// SmartPayloadBuilder utility for consistent response formatting
const SmartPayloadBuilder = {
  success(message, data = null) {
    return {
      ok: true,
      message,
      data,
      timestamp: new Date().toISOString()
    };
  },

  /** @param {*} details */
  error(message, details = null) {
    return {
      ok: false,
      message,
      error: details,
      timestamp: new Date().toISOString()
    };
  },

  warning(message, data = null) {
    return {
      ok: true,
      message,
      data,
      warning: true,
      timestamp: new Date().toISOString()
    };
  }
};

export default SmartPayloadBuilder;
