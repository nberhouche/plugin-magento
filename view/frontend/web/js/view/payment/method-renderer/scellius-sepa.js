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
                template: 'Lyranetwork_Scellius/payment/scellius-sepa',
                scelliusUseIdentifier: 1,
            },

            initObservable: function() {
                this._super();
                this.observe('scelliusUseIdentifier');

                return this;
            },

            getData: function() {
                var data = this._super();

                if (this.isOneClick()) {
                    data['additional_data']['scellius_sepa_use_identifier'] = this.scelliusUseIdentifier();
                }

                return data;
            },

            isOneClick: function() {
                return window.checkoutConfig.payment[this.item.method].oneClick || false;
            },

            getMaskedPan: function() {
                return window.checkoutConfig.payment[this.item.method].maskedPan || null;
            },

            updatePaymentBlock: function(blockName) {
                $('.payment-method._active .payment-method-content .scellius-identifier li.scellius-sepa-block').hide();
                $('li.scellius-sepa-' + blockName + '-block').show();
            },
        });
    }
);
