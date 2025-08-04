/**
 * Copyright © Lyra Network.
 * This file is part of Scellius plugin for Magento 2. See COPYING.md for license details.
 *
 * @author    Lyra Network (https://www.lyra.com/)
 * @copyright Lyra Network
 * @license   https://opensource.org/licenses/osl-3.0.php Open Software License (OSL 3.0)
 */

/*browser:true*/
/*global define*/
define(
    [
        'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-abstract',
        'Magento_Checkout/js/action/select-payment-method',
        'Magento_Checkout/js/checkout-data'
    ],
    function(
        Component,
        selectPaymentMethodAction,
        checkoutData
    ) {
        'use strict';

        return Component.extend({
            defaults: {
                template: 'Lyranetwork_Scellius/payment/scellius-other',
                scelliusOtherOption: window.checkoutConfig.payment.scellius_other.availableOptions ?
                        window.checkoutConfig.payment.scellius_other.availableOptions[0]['key'] : null,
            },

            initObservable: function() {
                this._super();
                this.observe('scelliusOtherOption');

                return this;
            },

            getData: function() {
                var data = this._super();

                data['additional_data']['scellius_other_option'] = this.scelliusOtherOption();

                return data;
            },

            /**
             * Get payment method code
             */
            getOptionCode: function(option) {
                return this.getCode() + '_' + option;
            },

            /**
             * Get payment method data
             */
            getOptionData: function(method) {
                var data = this.getData();
                data['method'] =  method;

                return data;
            },

            selectOptionPaymentMethod: function(option) {
                var method = this.getCode() + '_' + option;

                selectPaymentMethodAction(this.getOptionData('scellius_other'));
                checkoutData.setSelectedPaymentMethod(method);

                return true;
            },

            showLabel: function() {
                return true;
            },

            getAvailableOptions: function() {
                return window.checkoutConfig.payment.scellius_other.availableOptions;
            },

            getRegroupMode: function() {
                return window.checkoutConfig.payment.scellius_other.regroupMode;
            },

            scelliusOptionChecked: function() {
                return checkoutData.getSelectedPaymentMethod();
            }
        });
    }
);
