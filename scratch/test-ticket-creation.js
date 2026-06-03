async function testTicketCreation() {
  console.log('--- TESTING TICKET CREATION ---');
  try {
    const backendUrl = 'http://localhost:5000/api';
    let token = '';

    // 1. Try to login
    console.log('Attempting to login as customer...');
    const loginRes = await fetch(`${backendUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'customer.alex@example.com',
        password: 'customerpass123'
      })
    });
    
    const loginData = await loginRes.json();
    if (loginData.success) {
      token = loginData.accessToken;
      console.log('✅ Customer logged in successfully!');
    } else {
      console.log('User not registered or invalid credentials. Registering a new customer...');
      const registerRes = await fetch(`${backendUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Alex Mercer',
          email: 'customer.alex@example.com',
          phoneNumber: '+15550122',
          password: 'customerpass123',
          confirmPassword: 'customerpass123',
          role: 'customer'
        })
      });
      const registerData = await registerRes.json();
      if (!registerData.success) {
        throw new Error(`Customer registration failed: ${registerData.message}`);
      }
      token = registerData.accessToken;
      console.log('✅ Customer registered successfully!');
    }

    // 2. Submit a ticket using FormData (multipart/form-data)
    console.log('\nSubmitting a support ticket as multipart/form-data...');
    const formData = new FormData();
    formData.append('title', 'Test Support Ticket');
    formData.append('description', 'This is a test support ticket to verify the Mongoose pre-save hook.');
    formData.append('category', 'Technical Issue');
    formData.append('priority', 'high');
    formData.append('isComplaint', 'true');

    const submitRes = await fetch(`${backendUrl}/tickets`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // Do NOT set Content-Type header manually when sending FormData,
        // the browser/fetch client will auto-set it with the boundary string!
      },
      body: formData
    });
    
    const submitResult = await submitRes.json();
    console.log('Submit Result Status:', submitRes.status);
    console.log('Submit Result Body:', JSON.stringify(submitResult, null, 2));

    if (!submitResult.success) {
      throw new Error(`Ticket submission failed: ${submitResult.message}`);
    }

    console.log('\n✅ Success! Ticket was created successfully.');
  } catch (error) {
    console.error('\n❌ Test Failed:', error.message);
  }
}

testTicketCreation();
