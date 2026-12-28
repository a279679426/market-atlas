export default {
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'charts', test: /node_modules\/(recharts|d3-|victory-vendor|decimal.js-light)/ },
            { name: 'react', test: /node_modules\/(react-dom|react|scheduler)\//, priority: 20 },
          ],
        },
      },
    },
  },
};
