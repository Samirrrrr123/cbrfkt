const soap = require('soap');
const xml2js = require('xml2js');
const parser = new xml2js.Parser();

const CBR_WSDL = 'https://www.cbr.ru/DailyInfoWebServ/DailyInfo.asmx?WSDL';

async function createClient() {
  return new Promise((resolve, reject) => {
    soap.createClient(CBR_WSDL, (err, client) => {
      if (err) reject(err);
      else resolve(client);
    });
  });
}

async function getValutes() {
  try {
    const client = await createClient();
    const today = new Date().toISOString().split('T')[0];
    
    const [cursResult, enumResult] = await Promise.all([
      new Promise((resolve, reject) => {
        client.GetCursOnDateXML({ On_date: today }, (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      }),
      new Promise((resolve, reject) => {
        client.EnumValutesXML({ Seld: false }, (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      })
    ]);

    const cursXml = cursResult.GetCursOnDateXMLResult;
    const enumXml = enumResult.EnumValutesXMLResult;
    
    let cursData = {};
    let enumData = {};
    
    await Promise.all([
      new Promise((resolve) => {
        parser.parseString(cursXml, (err, result) => {
          if (!err && result.ValuteData && result.ValuteData.ValuteCursOnDate) {
            result.ValuteData.ValuteCursOnDate.forEach(item => {
              if (item.VchCode && item.VchCode[0] && item.Vcurs && item.Vcurs[0]) {
                cursData[item.VchCode[0]] = parseFloat(item.Vcurs[0]);
              }
            });
          }
          resolve();
        });
      }),
      new Promise((resolve) => {
        parser.parseString(enumXml, (err, result) => {
          if (!err && result.ValuteData && result.ValuteData.EnumValutes) {
            result.ValuteData.EnumValutes.forEach(item => {
              if (item.Vcode && item.Vcode[0] && item.Vname && item.Vname[0]) {
                enumData[item.Vcode[0]] = item.Vname[0];
              }
            });
          }
          resolve();
        });
      })
    ]);

    const valutes = [];
    for (const code in enumData) {
      if (cursData[code]) {
        valutes.push({
          code: code,
          name: enumData[code],
          value: cursData[code]
        });
      }
    }

    return valutes;
  } catch (error) {
    console.error('Error in getValutes:', error);
    throw error;
  }
}

async function getValuteDynamic(code, fromDate, toDate) {
  try {
    const client = await createClient();
    
    return new Promise((resolve, reject) => {
      client.GetCursDynamicXML({
        FromDate: fromDate,
        ToDate: toDate,
        ValutaCode: code
      }, async (err, result) => {
        if (err) {
          reject(err);
          return;
        }

        const xml = result.GetCursDynamicXMLResult;
        const dynamic = [];

        parser.parseString(xml, (parseErr, parseResult) => {
          if (parseErr) {
            reject(parseErr);
            return;
          }

          if (parseResult.ValuteData && parseResult.ValuteData.ValuteCursDynamic) {
            parseResult.ValuteData.ValuteCursDynamic.forEach(item => {
              if (item.CursDate && item.CursDate[0] && item.Vcurs && item.Vcurs[0]) {
                const date = new Date(item.CursDate[0]);
                const formattedDate = `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth() + 1).toString().padStart(2, '0')}.${date.getFullYear()}`;
                
                dynamic.push({
                  date: formattedDate,
                  value: parseFloat(item.Vcurs[0])
                });
              }
            });
          }

          resolve(dynamic);
        });
      });
    });
  } catch (error) {
    console.error('Error in getValuteDynamic:', error);
    throw error;
  }
}

module.exports = {
  getValutes,
  getValuteDynamic
};