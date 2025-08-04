<?php
/**
 * Copyright © Lyra Network.
 * This file is part of Scellius plugin for Magento 2. See COPYING.md for license details.
 *
 * @author    Lyra Network (https://www.lyra.com/)
 * @copyright Lyra Network
 * @license   https://opensource.org/licenses/osl-3.0.php Open Software License (OSL 3.0)
 */
namespace Lyranetwork\Scellius\Controller\Processor;

use Lyranetwork\Scellius\Helper\Payment;
use Lyranetwork\Scellius\Model\ResponseException;

class ResponseProcessor
{
    /**
     * @var \Lyranetwork\Scellius\Helper\Data
     */
    protected $dataHelper;

    /**
     * @var \Lyranetwork\Scellius\Helper\Payment
     */
    protected $paymentHelper;

    /**
     * @var \Lyranetwork\Scellius\Model\Api\Form\ResponseFactory
     */
    protected $scelliusResponseFactory;

    /**
     * @param \Lyranetwork\Scellius\Helper\Data $dataHelper
     * @param \Lyranetwork\Scellius\Helper\Payment $paymentHelper
     * @param \Lyranetwork\Scellius\Model\Api\Form\ResponseFactory $scelliusResponseFactory
     */
    public function __construct(
        \Lyranetwork\Scellius\Helper\Data $dataHelper,
        \Lyranetwork\Scellius\Helper\Payment $paymentHelper,
        \Lyranetwork\Scellius\Model\Api\Form\ResponseFactory $scelliusResponseFactory
    ) {
        $this->dataHelper = $dataHelper;
        $this->paymentHelper = $paymentHelper;
        $this->scelliusResponseFactory = $scelliusResponseFactory;
    }

    public function execute(
        \Magento\Sales\Model\Order $order,
        \Lyranetwork\Scellius\Model\Api\Form\Response $response
    ) {
        $this->dataHelper->log("Request authenticated for order #{$order->getIncrementId()}.");

        if ($order->getStatus() === 'pending_payment') {
            // Order waiting for payment.
            $this->dataHelper->log("Order #{$order->getIncrementId()} is waiting payment.");
            $this->dataHelper->log("Payment result for order #{$order->getIncrementId()}: " . ($response->get('error_message') ?: $response->getLogMessage()));

            if ($response->isAcceptedPayment()) {
                $this->dataHelper->log("Payment for order #{$order->getIncrementId()} has been confirmed by client return !" .
                     " This means the notification URL did not work.", \Psr\Log\LogLevel::WARNING);

                // Save order and optionally create invoice.
                $this->paymentHelper->registerOrder($order, $response);

                // Display success page.
                return [
                    'case' => Payment::SUCCESS,
                    'warn' => true // Notification URL warn in TEST mode.
                ];
            } else {
                $this->dataHelper->log("Payment for order #{$order->getIncrementId()} has failed.");

                // Cancel order.
                $this->paymentHelper->cancelOrder($order, $response);

                // Redirect to cart page.
                $case = $response->isCancelledPayment() ? Payment::CANCEL : Payment::FAILURE;
                return [
                    'case' => $case,
                    'warn' => false
                ];
            }
        } else {
            // Payment already processed.
            $this->dataHelper->log("Order #{$order->getIncrementId()} has already been processed.");

            $storeId = $order->getStore()->getId();
            $acceptedStatus = $this->dataHelper->getCommonConfigData('registered_order_status', $storeId);
            $successStatuses = [
                $acceptedStatus,
                'complete', // Virtual orders.
                'payment_review', // Pending payments.
                'fraud', // Fraud status is taken as successful because it's just a suspicion.
                'scellius_to_validate', // Payment will be OK after manual validation.
                'scellius_pending_transfer' // For SEPA payments.
            ];

            if ($order->isCanceled() && $response->isAcceptedPayment() && $response->getExtInfo('update_order')) {
                $this->dataHelper->log("Payment for order #{$order->getIncrementId()} has been confirmed by client return !" .
                " This means the notification URL did not work.", \Psr\Log\LogLevel::WARNING);

                $this->paymentHelper->unCancelOrder($order, $response);

                // Display success page.
                return [
                    'case' => Payment::SUCCESS,
                    'warn' => true // Notification URL warn in TEST mode.
                ];
            } elseif ($response->isAcceptedPayment() && in_array($order->getStatus(), $successStatuses)) {
                $this->dataHelper->log("Order #{$order->getIncrementId()} is confirmed.");

                return [
                    'case' => Payment::SUCCESS,
                    'warn' => false
                ];
            } elseif ($order->isCanceled() && ! $response->isAcceptedPayment()) {
                $this->dataHelper->log("Order #{$order->getIncrementId()} cancellation is confirmed.");

                $case = $response->isCancelledPayment() ? Payment::CANCEL : Payment::FAILURE;
                return [
                    'case' => $case,
                    'warn' => false
                ];
            } else {
                // Error case, the payment result and the order status do not match.
                $msg = "Invalid payment result received for already saved order #{$order->getIncrementId()}.";
                $msg .= " Payment result: {$response->getTransStatus()}, order status : {$order->getStatus()}.";

                throw new ResponseException($msg);
            }
        }
    }

    public function prepareResponse($params)
    {
        $order = $this->findOrder($params);

        $storeId = $order->getStore()->getId();

        // Load response API.
        $response = $this->scelliusResponseFactory->create(
            [
                'params' => $params,
                'ctx_mode' => $this->dataHelper->getCommonConfigData('ctx_mode', $storeId),
                'key_test' => $this->dataHelper->getCommonConfigData('key_test', $storeId),
                'key_prod' => $this->dataHelper->getCommonConfigData('key_prod', $storeId),
                'algo' => $this->dataHelper->getCommonConfigData('sign_algo', $storeId)
            ]
        );

        if (! $response->isAuthentified()) {
            // Authentification failed.
            $msg = "{$this->dataHelper->getIpAddress()} tries to access scellius/payment/response page without valid signature with parameters: " . json_encode($params);
            $msg .= "\n";
            $msg .= 'Signature algorithm selected in module settings must be the same as one selected in Scellius Back Office.';

            throw new ResponseException($msg);
        }

        return [
            'response' => $response,
            'order' => $order
        ];
    }

    private function findOrder($params)
    {
        $orderId = key_exists('vads_order_id', $params) ? $params['vads_order_id'] : null;
        if (! $orderId) {
            throw new ResponseException('Order ID is empty. Content: ' . json_encode($params));
        }

        // Load order.
        $order = $this->dataHelper->getOrderByIncrementId($orderId);
        if (! $order->getId()) {
            throw new ResponseException("Order not found with ID #{$orderId}.");
        }

        return $order;
    }

    public function getDataHelper()
    {
        return $this->dataHelper;
    }

    public function getScelliusResponseFactory()
    {
        return $this->scelliusResponseFactory;
    }
}
