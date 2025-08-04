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
        'jquery',
        'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-abstract'
    ],
    function($, Component) {
        'use strict';

        return Component.extend({
            defaults: {
                template: 'Lyranetwork_Scellius/payment/scellius-oney',
                scelliusOneyOption: window.checkoutConfig.payment.scellius_oney.availableOptions ?
                    window.checkoutConfig.payment.scellius_oney.availableOptions[0]['key'] : null
            },

            initObservable: function() {
                this._super().observe('scelliusOneyOption');
                return this;
            },

            getData: function() {
                var data = this._super();
                data['additional_data']['scellius_oney_option'] = this.scelliusOneyOption();

                return data;
            },

            showLabel: function() {
                return true;
            },

            getAvailableOptions: function() {
                return window.checkoutConfig.payment.scellius_oney.availableOptions;
            },

            getErrorMessage: function() {
                return $.cookie('scellius_oney_error');
            },

            isPlaceOrderActionAllowed: function() {
                if ($.cookie('scellius_oney_error')) {
                    return false;
                }

                return this._super();
            }
        });
    }
);
