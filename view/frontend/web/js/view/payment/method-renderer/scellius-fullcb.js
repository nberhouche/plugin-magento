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
                template: 'Lyranetwork_Scellius/payment/scellius-fullcb',
                scelliusFullcbOption: window.checkoutConfig.payment.scellius_fullcb.availableOptions ?
                    window.checkoutConfig.payment.scellius_fullcb.availableOptions[0]['key'] : null
            },

            initObservable: function() {
                this._super().observe('scelliusFullcbOption');
                return this;
            },

            getData: function() {
                var data = this._super();
                data['additional_data']['scellius_fullcb_option'] = this.scelliusFullcbOption();

                return data;
            },

            getAvailableOptions: function() {
                return window.checkoutConfig.payment.scellius_fullcb.availableOptions;
            }
        });
    }
);
