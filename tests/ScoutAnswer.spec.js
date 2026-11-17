
import { test } from '@playwright/test';
import XLSX from 'xlsx';
import path from 'path';

import { LoginPage } from '../pages/LoginPage';
import { ScoutAnswerPage } from '../pages/ScoutAnswerPage';

// Excel workbook path
const workbookPath = path.resolve(
  process.cwd(),
  'test-data',
  'GMAGTestData.xlsx'
);

// Find sheet name without case sensitivity
function getSheet(workbook, requiredName) {
  const actualName = workbook.SheetNames.find(
    name => name.trim().toLowerCase() === requiredName.toLowerCase()
  );

  if (!actualName) {
    throw new Error(
      `${requiredName} sheet was not found in GMAGTestData.xlsx. ` +
      `Available sheets: ${workbook.SheetNames.join(', ')}`
    );
  }

  return workbook.Sheets[actualName];
}

// Read Excel data
function readExcelData() {
  const workbook = XLSX.readFile(workbookPath);

  console.log('Available Excel sheets:', workbook.SheetNames);

  const loginSheet = getSheet(workbook, 'Login');
  const answersSheet = getSheet(workbook, 'Answers');

  const loginData = XLSX.utils.sheet_to_json(loginSheet, {
    defval: '',
  });

  const answerData = XLSX.utils.sheet_to_json(answersSheet, {
    defval: '',
  });

  if (!loginData.length) {
    throw new Error('No login data found in Login sheet.');
  }

  if (!answerData.length) {
    throw new Error('No question data found in Answers sheet.');
  }

  return {
    login: loginData[0],
    answers: answerData,
  };
}

test('Answer Residential villa Scout and verify completion', async ({
  page,
}) => {
  // ~110 questions plus verification cannot fit in the default 120s.
  test.setTimeout(10 * 60 * 1000);

  // Read Excel data
  const { login, answers } = readExcelData();

  // Login details
  const email =
    login.Email ||
    login.email ||
    login.Username ||
    login.username;

  const password =
    login.Password ||
    login.password;

  if (!email || !password) {
    throw new Error(
      'Email and Password are required in the Login sheet.'
    );
  }

  // Get Scout details from Answers sheet
  const firstRow = answers[0];

  const propertyName = String(
    firstRow.PropertyName || ''
  ).trim();

  const scoutName = String(
    firstRow.ScoutName || ''
  ).trim();

  const templateName = String(
    firstRow.TemplateName || ''
  ).trim();

  // Validate required details
  if (!propertyName) {
    throw new Error('PropertyName is missing in Answers sheet.');
  }

  if (!scoutName) {
    throw new Error('ScoutName is missing in Answers sheet.');
  }

  if (!templateName) {
    throw new Error('TemplateName is missing in Answers sheet.');
  }

  // Only Residential villa template is allowed
  if (templateName.toLowerCase() !== 'residential villa') {
    throw new Error(
      `Only Residential villa template is allowed. Found: ${templateName}`
    );
  }

  // Validate that all rows belong to the same Scout and property
  for (const row of answers) {
    if (
      String(row.PropertyName || '').trim() !== propertyName ||
      String(row.ScoutName || '').trim() !== scoutName ||
      String(row.TemplateName || '').trim() !== templateName
    ) {
      throw new Error(
        'PropertyName, ScoutName and TemplateName must remain the same in every answer row.'
      );
    }
  }

  console.log('Property:', propertyName);
  console.log('Scout:', scoutName);
  console.log('Template:', templateName);
  console.log('Total question rows:', answers.length);

  // Initialize existing page classes
  const loginPage = new LoginPage(page);
  const scoutAnswerPage = new ScoutAnswerPage(page);

  // STEP 1: Login
  await loginPage.openLoginPage();

  await loginPage.login(email, password);

  await loginPage.verifyLoginSuccessful();

  // STEP 2: Open Property
  await scoutAnswerPage.openProperties();

  await scoutAnswerPage.selectProperty(propertyName);

  // STEP 3: Open Scout
  await scoutAnswerPage.openScoutMenu();

  await scoutAnswerPage.searchScout(scoutName);

  await scoutAnswerPage.openScoutAnswer();

  // STEP 4: Select Residential villa template
  await scoutAnswerPage.selectTemplate(templateName);

  await scoutAnswerPage.logScoutStatus('Status before answering');

  // STEP 5: Answer all questions using Excel data
  await scoutAnswerPage.answerAllQuestions(answers);

  // STEP 6: Verify answers
  await scoutAnswerPage.verifyAnswers(answers);

  // STEP 7: Every section is N / N answered and status is Completed
  await scoutAnswerPage.verifyScoutCompleted();

  console.log(
    `Scout "${scoutName}" completed successfully for "${propertyName}".`
  );
});
