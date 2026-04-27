import { google } from 'googleapis';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

export async function getGoogleSheetsClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  let privateKey = process.env.GOOGLE_PRIVATE_KEY || '';

  // 앞뒤 쌍따옴표 제거 및 \n 문자열을 실제 줄바꿈으로 변환
  privateKey = privateKey.replace(/^"|"$/g, '').replace(/\\n/g, '\n');

  if (!email || !privateKey) {
    throw new Error('Google credentials not found');
  }

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: email,
      private_key: privateKey,
    },
    scopes: SCOPES,
  });

  const sheets = google.sheets({ version: 'v4', auth });
  return sheets;
}

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_ID;

// Matches 시트 작업
export async function getMatches() {
  const sheets = await getGoogleSheetsClient();
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Matches!A1:G',
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) return [];

    // 헤더행(첫 줄이 id나 matchId인 경우)은 제외하고 모든 행 파싱
    return rows
      .filter(row => row[0] && String(row[0]).toLowerCase().trim() !== 'id' && String(row[0]).toLowerCase().trim() !== 'matchid')
      .map(row => ({
      id: String(row[0]).trim(),
      title: row[1],
      optionA: row[2],
      optionB: row[3],
      startAt: row[4],
      endAt: row[5],
      active: String(row[6]).toLowerCase() === 'true',
    })).filter(m => m.id); // 삭제되어 비워진 행은 반환하지 않음
  } catch (error) {
    console.error('Error fetching matches:', error);
    return [];
  }
}

export async function deleteMatch(matchId) {
  const sheets = await getGoogleSheetsClient();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: 'Matches!A:G',
  });
  const rows = response.data.values;
  if (!rows) return;
  const rowIndex = rows.findIndex(row => row[0] === matchId);
  if (rowIndex === -1) throw new Error('Match not found');

  // 삭제 시 행 자체를 완전히 날리면 ID 인덱싱이 밀릴 수 있으므로 깔끔하게 값을 모두 비워줍니다.
  await sheets.spreadsheets.values.clear({
    spreadsheetId: SPREADSHEET_ID,
    range: `Matches!A${rowIndex + 1}:G${rowIndex + 1}`,
  });
}

export async function createMatch(matchData) {
  const sheets = await getGoogleSheetsClient();
  const { id, title, optionA, optionB, startAt, endAt } = matchData;
  const active = true;

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: 'Matches!A1:G1',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[id, title, optionA, optionB, startAt, endAt, active.toString()]],
    },
  });
}

// Votes 시트 작업
export async function getVotesByMatchId(matchId) {
  const sheets = await getGoogleSheetsClient();
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Votes!A1:D',
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) return [];

    // 헤더행(첫 줄이 matchId인 경우) 제외하고 전부 파싱 (시트 첫 줄에 데이터가 들어가 있을 수도 있기 때문)
    return rows
      .filter(row => row[0] && String(row[0]).toLowerCase().trim() !== 'matchid' && String(row[0]).toLowerCase().trim() !== 'id')
      .map(row => ({
        matchId: String(row[0]).trim(),
        userEmail: row[1],
        choice: row[2] ? String(row[2]).trim() : '',
        votedAt: row[3]
      }))
      // 공백이 섞여 있을 수 있으므로 String 변환 후 trim하여 비교
      .filter(vote => vote.matchId === String(matchId).trim());
  } catch (error) {
    console.error('Error fetching votes:', error);
    return [];
  }
}

export async function castVote(matchId, userEmail, choice) {
  const sheets = await getGoogleSheetsClient();

  // 중복 투표 방지를 위해 기존 투표 확인 (경쟁 조건이 있을 수 있으나 간단한 버전에서는 이대로 유지)
  const existingVotes = await getVotesByMatchId(matchId);
  if (existingVotes.some(vote => vote.userEmail === userEmail)) {
    throw new Error('Already voted');
  }

  const votedAt = new Date().toISOString();
  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: 'Votes!A1:D1',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[matchId, userEmail, choice, votedAt]],
    },
  });
}
