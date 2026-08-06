const fetch = require('node-fetch');

async function testParallelEmails() {
  const url = 'https://pbh.invadecode.ai/api/send-email';
  
  const req1 = fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subject: 'Parallel Test - Internal',
      htmlContent: 'Internal team email test',
      to: 'shravanikhurpe11@gmail.com'
    })
  });

  const req2 = fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subject: 'Parallel Test - Auto Responder',
      htmlContent: 'Auto responder test',
      to: 'shravanikhurpe11@gmail.com'
    })
  });

  console.log('Sending parallel requests...');
  const [res1, res2] = await Promise.all([req1, req2]);
  
  const data1 = await res1.json();
  const data2 = await res2.json();
  
  console.log('Internal Response:', res1.status, data1);
  console.log('Auto-Responder Response:', res2.status, data2);
}

testParallelEmails();
