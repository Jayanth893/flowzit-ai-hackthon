async function runEndToEndTest() {
  console.log('--- CAREBOT AI ORDER LOGISTICS END-TO-END VERIFICATION ---\n');

  try {
    const backendUrl = 'http://localhost:5000/api';

    // 1. Admin Login to acquire JWT access token
    console.log('Step 1: Logging in as Admin...');
    const loginRes = await fetch(`${backendUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@carebot.ai',
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    if (!loginData.success) {
      throw new Error(`Admin login failed: ${loginData.message}`);
    }
    const token = loginData.accessToken;
    console.log('✅ Admin authenticated successfully!\n');

    // 2. Admin creates a new order ORD-1003
    console.log('Step 2: Admin creating a new order record "ORD-1003"...');
    const orderData = {
      orderNumber: 'ORD-1003',
      email: 'customer@carebot.ai',
      productName: 'CareBot AI Smart Camera Kit',
      carrier: 'UPS',
      trackingNumber: 'UPS-7766554433',
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString() // 5 days from now
    };
    
    const createRes = await fetch(`${backendUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(orderData)
    });
    const createResult = await createRes.json();
    if (!createResult.success) {
      throw new Error(`Order creation failed: ${createResult.message}`);
    }
    console.log('✅ Order tracking details initialized successfully!\n');

    // 3. Track the order publicly
    console.log('Step 3: Checking newly created order via Public Tracker...');
    const trackRes = await fetch(`${backendUrl}/orders/track?orderNumber=ORD-1003&email=customer@carebot.ai`);
    const trackResult = await trackRes.json();
    if (!trackResult.success) {
      throw new Error(`Tracking lookup failed: ${trackResult.message}`);
    }
    
    const dbOrder = trackResult.order;
    console.log(`✅ Retrieved Order details from Public Gateway:`);
    console.log(`  - Order Number: ${dbOrder.orderNumber}`);
    console.log(`  - Product: ${dbOrder.productName}`);
    console.log(`  - Carrier: ${dbOrder.carrier}`);
    console.log(`  - Estimated Delivery: ${dbOrder.estimatedDelivery}`);
    console.log(`  - Current Status: ${dbOrder.status}`);
    console.log(`  - Current Timeline Event: ${dbOrder.timeline[0].status} | Location: ${dbOrder.timeline[0].location} | Description: ${dbOrder.timeline[0].description}\n`);

    // 4. Update the order checkpoint status to 'Shipped'
    console.log('Step 4: Updating status to "Shipped" and appending logistics checkpoint...');
    const updateRes = await fetch(`${backendUrl}/orders/${dbOrder._id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        status: 'Shipped',
        location: 'UPS Regional Sorting Facility, Chicago IL',
        description: 'Package has been sorted and loaded onto long-distance air shipping container.'
      })
    });
    const updateResult = await updateRes.json();
    if (!updateResult.success) {
      throw new Error(`Order update failed: ${updateResult.message}`);
    }
    console.log('✅ Logistics checkpoint appended successfully!\n');

    // 5. Track the order again to verify changes are displayed on the public timeline
    console.log('Step 5: Verifying updated timeline on Public Tracker...');
    const verifyRes = await fetch(`${backendUrl}/orders/track?orderNumber=ORD-1003&email=customer@carebot.ai`);
    const verifyResult = await verifyRes.json();
    if (!verifyResult.success) {
      throw new Error(`Verification lookup failed: ${verifyResult.message}`);
    }

    const updatedOrder = verifyResult.order;
    console.log(`✅ Success! Updated Order Timeline:`);
    console.log(`  - Order Number: ${updatedOrder.orderNumber}`);
    console.log(`  - Status: ${updatedOrder.status}`);
    console.log(`  - Timeline Steps (${updatedOrder.timeline.length}):`);
    updatedOrder.timeline.forEach((step, idx) => {
      console.log(`    [Milestone ${idx + 1}] Status: ${step.status} | Location: ${step.location}`);
      console.log(`      Detail: ${step.description}`);
      console.log(`      Time: ${step.timestamp}`);
    });

  } catch (error) {
    console.error('❌ Integration Test Failed:', error.message);
  }
}

runEndToEndTest();
