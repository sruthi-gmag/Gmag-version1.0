
const XLSX = require('xlsx');
const path = require('path');

class ExcelUtils {
  static readExcel(filePath, sheetName) {
    const absolutePath = path.resolve(filePath);

    console.log(`Reading Excel: ${absolutePath}`);
    console.log(`Worksheet: ${sheetName}`);

    const workbook = XLSX.readFile(absolutePath);
    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
      throw new Error(
        `Sheet "${sheetName}" not found in ${absolutePath}. ` +
        `Available sheets: ${workbook.SheetNames.join(', ')}`
      );
    }

    const data = XLSX.utils.sheet_to_json(worksheet, {
      defval: '',
      raw: false,
    });

    if (data.length === 0) {
      throw new Error(`No test data found in sheet "${sheetName}".`);
    }

    return data;
  }
}

module.exports = ExcelUtils;
