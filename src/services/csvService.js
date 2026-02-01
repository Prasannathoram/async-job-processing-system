const fs = require('fs');
const path = require('path');

module.exports = async (jobId, data) => {
  const filePath = `/usr/src/app/output/${jobId}.csv`;
  const headers = Object.keys(data.data[0]).join(',');
  const rows = data.data.map(o => Object.values(o).join(',')).join('\n');

  fs.writeFileSync(filePath, `${headers}\n${rows}`);
  return { filePath };
};
