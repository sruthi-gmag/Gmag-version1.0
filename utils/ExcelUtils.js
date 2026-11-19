
const XLSX = require('xlsx');
const path = require('path');

class ExcelUtils {
  static readExcel(filePath, sheetName) {
    const absolutePath = path.resolve(filePath);

    console.log(`Reading Excel: ${absolutePath}`);
    console.log(`Worksheet: ${sheetName}`);

    const workbook = XLSX.readFile(absolutePath, { cellNF: true });
    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
      throw new Error(
        `Sheet "${sheetName}" not found in ${absolutePath}. ` +
        `Available sheets: ${workbook.SheetNames.join(', ')}`
      );
    }

    // Excel turns typed dates into real date cells, which would be read as M/D/YY.
    // Always hand dates to the tests as DD/MM/YYYY.
    for (const [address, cell] of Object.entries(worksheet)) {
      if (address[0] !== '!' && cell.t === 'n' && cell.z && XLSX.SSF.is_date(cell.z)) {
        const { y, m, d } = XLSX.SSF.parse_date_code(cell.v);
        cell.w = String(d).padStart(2, '0') + '/' + String(m).padStart(2, '0') + '/' + y;
      }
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
