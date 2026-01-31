const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('path');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    // Force @react-native-google-signin/google-signin to use compiled lib
    // instead of src (avoids "Unable to resolve module ./buttons/GoogleSigninButton")
    resolveRequest: (context, moduleName, platform) => {
      if (moduleName === '@react-native-google-signin/google-signin') {
        const packagePath = path.resolve(
          __dirname,
          'node_modules/@react-native-google-signin/google-signin/lib/commonjs/index.js'
        );
        return { type: 'sourceFile', filePath: packagePath };
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
