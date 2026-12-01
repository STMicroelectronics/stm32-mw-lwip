/**
  * @file Helpers functions used for LwIP SW component
  * @attention
  *
  * Copyright (c) 2026 STMicroelectronics.
  * All rights reserved.
  *
  * This software is licensed under terms that can be found in the LICENSE file
  * in the root directory of this software component.
  * If no LICENSE file comes with this software, it is provided AS-IS.
  *
**/

/**
 * Normalize interface configuration into an iterable list.
 * Supports legacy array format and object-based formats.
 * @param {any} interfaceConfig interface context value
 * @returns {Array}
 */
function normalizeInterfaceList(interfaceConfig) {
  if (Array.isArray(interfaceConfig)) {
    return interfaceConfig;
  }

  if (interfaceConfig && typeof interfaceConfig === "object") {
    if (Array.isArray(interfaceConfig.interfaces)) {
      return interfaceConfig.interfaces;
    }

    if (Array.isArray(interfaceConfig["interface list"])) {
      return interfaceConfig["interface list"];
    }
  }

  return [];
}

/**
 * Return true if at least one configured interface is Ethernet.
 * @param {any} interfaceConfig interface context value
 * @returns {boolean}
 */
function helper_lwip_has_ethernet_interface(interfaceConfig) {
  try {
    var interfaces = normalizeInterfaceList(interfaceConfig);
    return interfaces.some(function (itf) {
      return itf && itf.logical_config && itf.logical_config.interface_type === "ETH";
    });
  } catch (e) {
    console.error("[ERROR] helper_lwip_has_ethernet_interface: " + e);
    return false;
  }
}
/**
 * Return true if at least one configured interface is custom.
 * @param {any} interfaceConfig interface context value
 * @returns {boolean}
 */
function helper_lwip_has_custom_interface(interfaceConfig) {
  try {
    var interfaces = normalizeInterfaceList(interfaceConfig);
    return interfaces.some(function (itf) {
      return itf && itf.logical_config && itf.logical_config.interface_type === "CUSTOM";
    });
  } catch (e) {
    console.error("[ERROR] helper_lwip_has_custom_interface: " + e);
    return false;
  }
}

/**
 * Return the PHY instance code name of an Ethernet interface, or undefined for
 * non-Ethernet interfaces.
 * @param {object} itf network interface context value
 * @returns {number|undefined}
 */
function helper_lwip_eth_phy_instance(itf) {
  if (itf && itf.logical_config && itf.logical_config.interface_type === "ETH"
      && itf.resources_allocation && itf.resources_allocation.eth_config) {
    return itf.resources_allocation.eth_config.phy_instance_name;
  }
  return undefined;
}

/**
 * Return true when the interface at currentIndex is the first one using the given
 * PHY instance. Used to initialize a shared PHY only once. When each interface
 * uses its own PHY instance, every interface is the first user of its PHY.
 * @param {any} networkInterfaces network_interfaces context value
 * @param {number} currentIndex index of the current interface in the array
 * @param {number} phyInstanceName PHY instance code name of the current interface
 * @returns {boolean}
 */
function helper_lwip_is_first_phy_use(networkInterfaces, currentIndex, phyInstanceName) {
  try {
    var interfaces = normalizeInterfaceList(networkInterfaces);
    for (var i = 0; (i < currentIndex) && (i < interfaces.length); i++) {
      if (helper_lwip_eth_phy_instance(interfaces[i]) === phyInstanceName) {
        return false;
      }
    }
    return true;
  } catch (e) {
    console.error("[ERROR] helper_lwip_is_first_phy_use: " + e);
    return true;
  }
}

/**
 * Return true when the interface at currentIndex is the last one using the given
 * PHY instance. Used to deinitialize a shared PHY only once. When each interface
 * uses its own PHY instance, every interface is the last user of its PHY.
 * @param {any} networkInterfaces network_interfaces context value
 * @param {number} currentIndex index of the current interface in the array
 * @param {number} phyInstanceName PHY instance code name of the current interface
 * @returns {boolean}
 */
function helper_lwip_is_last_phy_use(networkInterfaces, currentIndex, phyInstanceName) {
  try {
    var interfaces = normalizeInterfaceList(networkInterfaces);
    for (var i = currentIndex + 1; i < interfaces.length; i++) {
      if (helper_lwip_eth_phy_instance(interfaces[i]) === phyInstanceName) {
        return false;
      }
    }
    return true;
  } catch (e) {
    console.error("[ERROR] helper_lwip_is_last_phy_use: " + e);
    return true;
  }
}

/**
 * Return true if the selected Ethernet media interface supports 1000 Mbps.
 * @param {object} peripheralsResourceManagerAPI PeripheralsResourceManagerAPI context object
 * @returns {boolean}
 */
function helper_lwip_ethernet_supports_gigabit(peripheralsResourceManagerAPI) {
  try {
    if (!peripheralsResourceManagerAPI || typeof peripheralsResourceManagerAPI.getHardwareIpDescription !== "function") {
      return false;
    }
    var peripheralName = "ETH1";
    var ethHardwareDescription = peripheralsResourceManagerAPI.getHardwareIpDescription(peripheralName);

    var ethFeatures = ethHardwareDescription.features;
    return ((ethFeatures?.ETH_RGMII_EN === 1) || (ethFeatures?.ETH_GMII_EN === 1));
  } catch (e) {
    console.error("[ERROR] helper_lwip_ethernet_supports_gigabit: " + e);
    return false;
  }
}

/**
 * Return the number of Ethernet TX channels.
 * @param {object} peripheralsResourceManagerAPI PeripheralsResourceManagerAPI context object
 * @returns {integer}
 */
function helper_lwip_ethernet_tx_channels_nb(peripheralsResourceManagerAPI) {
  try {
    if (!peripheralsResourceManagerAPI || typeof peripheralsResourceManagerAPI.getHardwareIpDescription !== "function") {
      return false;
    }
    var peripheralName = "ETH1";
    var ethHardwareDescription = peripheralsResourceManagerAPI.getHardwareIpDescription(peripheralName);

    var ethFeatures = ethHardwareDescription.features;
    return (ethFeatures.ETH_NUM_TXQ);
  } catch (e) {
    console.error("[ERROR] helper_lwip_ethernet_tx_channels_nb: " + e);
    return false;
  }
}

/**
 * Return the number of Ethernet RX channels.
 * @param {object} peripheralsResourceManagerAPI PeripheralsResourceManagerAPI context object
 * @returns {integer}
 */
function helper_lwip_ethernet_rx_channels_nb(peripheralsResourceManagerAPI) {
  try {
    if (!peripheralsResourceManagerAPI || typeof peripheralsResourceManagerAPI.getHardwareIpDescription !== "function") {
      return false;
    }
    var peripheralName = "ETH1";
    var ethHardwareDescription = peripheralsResourceManagerAPI.getHardwareIpDescription(peripheralName);

    var ethFeatures = ethHardwareDescription.features;
    return (ethFeatures.ETH_NUM_RXQ);
  } catch (e) {
    console.error("[ERROR] helper_lwip_ethernet_rx_channels_nb: " + e);
    return false;
  }
}

/**
 * Return true when Cortex D-Cache is enabled in SystemInit configuration.
 * Source path: system_configuration.cortex_dcache_enable
 * @param {object} swConfigurationApi SWConfigurationAPI context object
 * @returns {boolean}
 */
function helper_lwip_uses_data_cache(swConfigurationApi) {
  try {
    if (!swConfigurationApi || typeof swConfigurationApi.getSwInstancesConfiguration !== "function") {
      return false;
    }

    var filter = {
      cgroup: "STM32CubeMX2 Config",
      csub: "System"
    };
    var systemInitInstances = swConfigurationApi.getSwInstancesConfiguration(filter);
    if (!Array.isArray(systemInitInstances) || systemInitInstances.length === 0) {
      return false;
    }

    var dcacheEnabled =
      systemInitInstances[0] &&
      systemInitInstances[0].system_configuration &&
      systemInitInstances[0].system_configuration.cortex_dcache_enable;

    return dcacheEnabled === true;
  } catch (e) {
    console.error("[ERROR] helper_LWIP_uses_data_cache: " + e);
    return false;
  }
}

module.exports = {
  helper_lwip_has_ethernet_interface,
  helper_lwip_ethernet_supports_gigabit,
  helper_lwip_ethernet_tx_channels_nb,
  helper_lwip_ethernet_rx_channels_nb,
  helper_lwip_has_custom_interface,
  helper_lwip_is_first_phy_use,
  helper_lwip_is_last_phy_use,
  helper_lwip_uses_data_cache
};

