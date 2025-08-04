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
        'Lyranetwork_Scellius/js/view/payment/method-renderer/scellius-abstract'
    ],
    function(Component) {
        'use strict';

        return Component.extend({
            defaults: {
                template: 'Lyranetwork_Scellius/payment/scellius-multi',
                scelliusMultiOption: window.checkoutConfig.payment.scellius_multi.availableOptions ?
                    window.checkoutConfig.payment.scellius_multi.availableOptions[0]['key'] : null,
                scelliusCcType: window.checkoutConfig.payment.scellius_multi.availableCcTypes ?
                    window.checkoutConfig.payment.scellius_multi.availableCcTypes[0]['value'] : null
            },

            initObservable: function() {
                this._super();
                this.observe('scelliusCcType');
                this.observe('scelliusMultiOption');

                return this;
            },

            getData: function() {
                var data = this._super();

                if (this.getEntryMode() == 2) { // Payment means selection on merchant site.
                    data['additional_data']['scellius_multi_cc_type'] = this.scelliusCcType();
                }

                data['additional_data']['scellius_multi_option'] = this.scelliusMultiOption();

                return data;
            },

            showLabel: function() {
                return true;
            },

            getAvailableOptions: function() {
                return window.checkoutConfig.payment.scellius_multi.availableOptions;
            }
        });
    }
);
