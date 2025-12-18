const soap = require('soap');

const wsdlUrl = 'http://localhost:8000/wsdl';

console.log('=== Testing CBR SOAP Proxy ===\n');

soap.createClient(wsdlUrl, (err, client) => {
  if (err) {
    console.error('❌ Failed to create SOAP client:', err.message);
    return;
  }
  
  console.log('✅ SOAP client connected successfully');
  console.log('📋 Available methods:', Object.keys(client.describe().CBRService.CBRPort));
  console.log('');
  
  console.log('1️⃣  Testing getValutes()...');
  client.getValutes({}, (err, result, raw, soapHeader) => {
    if (err) {
      console.error('❌ getValutes error:', err.message);
      if (err.body) console.error('SOAP Fault:', err.body);
    } else {
      console.log('✅ getValutes call successful');
      console.log('Full response:', JSON.stringify(result, null, 2));
      
      if (result && result.getValutesResponse && result.getValutesResponse.result) {
        try {
          const data = JSON.parse(result.getValutesResponse.result);
          console.log(`\n📊 Received ${data.length} currencies:`);
          data.forEach((item, index) => {
            console.log(`   ${index + 1}. ${item.code} - ${item.name}: ${item.value} RUB`);
          });
        } catch (parseErr) {
          console.error('❌ JSON parse error:', parseErr.message);
          console.log('Raw result string:', result.getValutesResponse.result);
        }
      } else {
        console.error('❌ Unexpected response format');
        console.log('Result structure:', Object.keys(result));
      }
    }
    
    console.log('\n2️⃣  Testing getValute()...');
    client.getValute({
      code: 'R01235',
      fromDate: '2024-12-01',
      toDate: '2024-12-05'
    }, (err, result, raw, soapHeader) => {
      if (err) {
        console.error('❌ getValute error:', err.message);
      } else {
        console.log('✅ getValute call successful');
        console.log('Full response:', JSON.stringify(result, null, 2));
        
        if (result && result.getValuteResponse && result.getValuteResponse.result) {
          try {
            const data = JSON.parse(result.getValuteResponse.result);
            console.log(`\n📈 USD (R01235) exchange rate history:`);
            data.forEach(item => {
              console.log(`   📅 ${item.date}: ${item.value} RUB`);
            });
          } catch (parseErr) {
            console.error('❌ JSON parse error:', parseErr.message);
          }
        }
      }
      
      console.log('\n=== SOAP Testing Complete ===');
    });
  });
});