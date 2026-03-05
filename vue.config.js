module.exports = {
  lintOnSave: false,
  productionSourceMap: false,
  devServer: {
    port: 8081,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        pathRewrite: {
          '^/api': '/api'
        }
      },
      '/tenant-api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        pathRewrite: {
          '^/tenant-api': '/tenant-api'
        }
      }
    }
  }
}
