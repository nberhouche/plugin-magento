/**
 * Copyright © Lyra Network.
 * This file is part of Scellius plugin for Magento 2. See COPYING.md for license details.
 *
 * @author    Lyra Network (https://www.lyra.com/)
 * @copyright Lyra Network
 * @license   https://opensource.org/licenses/osl-3.0.php Open Software License (OSL 3.0)
 */

define(
    [
        'uiComponent',
        'Magento_Checkout/js/model/payment/renderer-list',
        'Magento_Checkout/js/view/payment/default'
    ],
    function(Component, rendererList) {
        'use strict';
        rendererList.push(
            {
                type: 'scellius_standard',
                component: 'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-standard'
            },
            {
                type: 'scellius_multi',
                component: 'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-multi'
            },
            {
                type: 'scellius_gift',
                component: 'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-gift'
            },
            {
                type: 'scellius_choozeo',
                component: 'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-choozeo'
            },
            {
                type: 'scellius_oney',
                component: 'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-oney'
            },
            {
                type: 'scellius_fullcb',
                component: 'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-fullcb'
            },
            {
                type: 'scellius_sepa',
                component: 'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-sepa'
            },
            {
                type: 'scellius_paypal',
                component: 'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-paypal'
            },
            {
                type: 'scellius_franfinance',
                component: 'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-franfinance'
            },
            {
                type: 'scellius_other',
                component: 'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-other'
            }
        );

        /** Add view logic here if needed */
        return Component.extend({});
    }
);
