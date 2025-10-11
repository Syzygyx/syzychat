const path = require('path');

module.exports = {
  entry: './src/index.js',
  output: {
    filename: 'syzychat.js',
    path: path.resolve(__dirname, 'dist'),
    library: 'SyzyChat',
    libraryTarget: 'umd',
    globalObject: 'this'
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader']
      }
    ]
  },
  resolve: {
    fallback: {
      "fs": false,
      "path": false,
      "crypto": false
    }
  }
};
