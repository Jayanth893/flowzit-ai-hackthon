const { queryKnowledgeBase } = require('./vector.service');

// Initialize OpenAI SDK if key is present
let openaiInstance = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key-here') {
  try {
    const { OpenAI } = require('openai');
    openaiInstance = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  } catch (err) {
    console.warn('Failed to initialize OpenAI SDK. Running on local NLP engine.', err.message);
  }
}

/**
 * High-fidelity local rule-based conversation engine.
 * Generates rich, contextual support answers drawn from RAG context documents.
 * Supports multi-language translation and localization for English, Hindi, and Telugu.
 */
const generateLocalNLPResponse = (messageText, contextDocs, language = 'en') => {
  const query = messageText.toLowerCase();

  // 1. DYNAMIC RAG RETRIEVAL MATCH
  // If we have semantically matched database document chunks, synthesize an accurate answer dynamically!
  if (contextDocs && contextDocs.length > 0) {
    const topDoc = contextDocs[0];
    
    // Choose language specific wrappers for a premium cognitive feel
    if (language === 'hi') {
      return {
        text: `हमारे आधिकारिक ज्ञानकोश (**${topDoc.title}**) के अनुसार:\n\n${topDoc.content}\n\n*क्या इस जानकारी से आपकी सहायता हुई? यदि आपको और सहायता की आवश्यकता है, तो कृपया मुझे बताएं!*`,
        sources: contextDocs
      };
    } else if (language === 'te') {
      return {
        text: `మా అధికారిక సమాచార నిధి (**${topDoc.title}**) ప్రకారం:\n\n${topDoc.content}\n\n*ఈ సమాచారం మీకు సహాయపడిందా? మీకు మరిన్ని వివరాలు కావాలంటే నన్ను అడగండి!*`,
        sources: contextDocs
      };
    } else {
      return {
        text: `Based on our verified knowledge base article (**${topDoc.title}**):\n\n${topDoc.content}\n\n*Did this answer your question? Let me know if you need any additional help!*`,
        sources: contextDocs
      };
    }
  }

  // 2. KEYWORD RULE-BASED MATCHERS (FALLBACK)
  // ----------------------------------------------------
  // HINDI LANGUAGE TRANSLATIONS
  // ----------------------------------------------------
  if (language === 'hi') {
    if (query.includes('refund') || query.includes('रिफंड') || query.includes('पैसा') || query.includes('पैसे') || query.includes('कैंसिल')) {
      return {
        text: `नमस्ते! आपके **रिफंड अनुरोध** के संबंध में:
        
हमारे आधिकारिक ज्ञानकोश के अनुसार:
* हम सभी प्लान्स (बेसिक, प्रोफेशनल और एंटरप्राइज) पर **30-दिनों की पूर्ण मनी-बैक गारंटी** प्रदान करते हैं।
* रिफंड अनुरोध दर्ज करने के लिए, कृपया **कस्टमर पोर्टल** पर जाएं, **"सपोर्ट टिकट बनाएं"** पर क्लिक करें, श्रेणी **"Billing"** या **"Refund Issue"** चुनें और अपना विवरण भरें।
* हमारा अकाउंट्स विभाग **5 से 10 कार्य दिवसों** के भीतर भुगतान आपके मूल भुगतान कार्ड पर वापस क्रेडिट कर देगा।

*क्या रिफंड या सब्सक्रिप्शन के संबंध में मैं आपकी कोई और सहायता कर सकता हूँ?*`,
        sources: contextDocs.filter(d => d.title.toLowerCase().includes('refund'))
      };
    }

    if (query.includes('delivery') || query.includes('ship') || query.includes('पहुंच') || query.includes('डिलीवरी') || query.includes('ऑर्डर') || query.includes('ट्रैक')) {
      const matches = query.match(/ord-\d+/i);
      const orderCode = matches ? matches[0].toUpperCase() : 'ORD-1001';

      let trackingDetails = '';
      if (orderCode === 'ORD-1001') {
        trackingDetails = `\n\n**ORD-1001 के लिए लाइव ट्रैकिंग स्थिति:**\n* **उत्पाद:** केयरबॉट एंटरप्राइज लाइसेंस\n* **स्थिति:** 🚚 *वितरण के लिए बाहर (Out for Delivery)* via USPS\n* **ट्रैकिंग कोड:** \`9400100000000000000000\`\n* **अनुमानित आगमन:** आज शाम 5:00 बजे से पहले`;
      } else if (orderCode === 'ORD-1002') {
        trackingDetails = `\n\n**ORD-1002 के लिए लाइव ट्रैकिंग स्थिति:**\n* **उत्पाद:** बेसिक प्लान कस्टम इंटीग्रेशन की\n* **स्थिति:** ✅ *वितरित (Delivered)* via DHL\n* **वितरण तिथि:** 2026-05-30`;
      } else {
        trackingDetails = `\n\n**${orderCode} के लिए ट्रैकिंग खोज परिणाम:**\n* **स्थिति:** *प्रक्रिया में (Processing)*\n* **अनुमानित प्रेषण:** अगले 24-48 घंटों के भीतर।`;
      }

      return {
        text: `नमस्ते! मैं आपके **ऑर्डर और डिलीवरी ट्रैकिंग** में निश्चित रूप से सहायता कर सकता हूँ।
        
शिपिंग दिशानिर्देशों के अनुसार:
* हम यूएसपीएस (USPS), फेडेक्स (FedEx) और डीएचएल (DHL) का उपयोग करके वैश्विक रूप से ऑर्डर भेजते हैं।
* घरेलू ऑर्डर **3-5 दिनों** में और अंतरराष्ट्रीय ऑर्डर **7-14 व्यावसायिक दिनों** में डिलीवर किए जाते हैं।
* आप हमारे एकीकृत ट्रैकर के माध्यम से वास्तविक समय में अपने ऑर्डर को ट्रैक कर सकते हैं।${trackingDetails}

*कृपया किसी अन्य ऑर्डर आईडी (जैसे ORD-1002) को ट्रैक करने के लिए उसे मैसेज में लिखें!*`,
        sources: contextDocs.filter(d => d.title.toLowerCase().includes('delivery') || d.title.toLowerCase().includes('track'))
      };
    }

    if (query.includes('complaint') || query.includes('शिकायत') || query.includes('खराब') || query.includes('देरी') || query.includes('लेट')) {
      return {
        text: `हमें यह जानकर अत्यंत खेद है कि आपको समस्या का सामना करना पड़ा। आपकी प्रतिक्रिया हमारे लिए बहुत महत्वपूर्ण है और हम इसे ठीक करने के लिए प्रतिबद्ध हैं।
        
औपचारिक ग्राहक शिकायत दर्ज करने के लिए:
1. **कस्टमर पोर्टल** पर जाएं।
2. **सपोर्ट टिकट बनाएं** फ़ॉर्म पर जाएं।
3. श्रेणी **"Complaint"** चुनें।
4. शीघ्र समाधान सुनिश्चित करने के लिए **"Lodge formal complaint"** विकल्प बॉक्स पर टिक करें।

एक बार सबमिट करने के बाद, हमारे वरिष्ठ सहायता प्रबंधक **24 घंटे** के भीतर आपकी समीक्षा करेंगे और समाधान भेजेंगे। हम हुई असुविधा के लिए ईमानदारी से क्षमा चाहते हैं।`,
        sources: contextDocs.filter(d => d.title.toLowerCase().includes('complaint'))
      };
    }

    if (query.includes('product') || query.includes('price') || query.includes('कीमत') || query.includes('रेट') || query.includes('प्लान') || query.includes('कीमतें')) {
      return {
        text: `मैं आपको **केयरबॉट एआई (CareBot AI) – कस्टमर केयर असिस्टेंट** के प्लान्स के बारे में बताना पसंद करूँगा!
        
हम आपकी टीम की ज़रूरतों के हिसाब से तीन लचीले सब्सक्रिप्शन प्लान्स प्रदान करते हैं:
1. **बेसिक ($29/माह)**: छोटे व्यवसायों के लिए उपयुक्त। इसमें मानक एआई चैट और टिकट फ़ॉर्म शामिल हैं।
2. **प्रोफेशनल ($79/माह)**: बढ़ते स्टार्टअप्स के लिए सर्वोत्तम। इसमें भूमिका-आधारित डैशबोर्ड और स्वचालित अलर्ट शामिल हैं।
3. **एंटरप्राइज ($249/माह)**: पूर्ण वेक्टर-मैचिंग RAG सहायता, पाइनकोन सिंक और समर्पित प्रबंधक।

*सभी प्लान्स डार्क/लाइट थीम का समर्थन करते हैं।* यदि आप प्लान लिंक चाहते हैं तो मुझे बताएं!`,
        sources: contextDocs.filter(d => d.title.toLowerCase().includes('product') || d.title.toLowerCase().includes('faq'))
      };
    }

    // Default Hindi Greeting
    return {
      text: `नमस्ते! मैं आपका समर्पित सहायक **केयरबॉट एआई (CareBot AI)** हूँ। 🤖

मैं ग्राहक सहायता स्वचालित करने के लिए प्रशिक्षित हूँ। आप मुझसे इन विषयों पर प्रश्न पूछ सकते हैं:
* 💳 **रिफंड नीति और बिलिंग** (उदा. *"मेरा रिफंड कब आएगा?"*)
* 📦 **ऑर्डर डिलीवरी और ट्रैकिंग** (उदा. *"ऑर्डर ORD-1001 ट्रैक करें"*)
* 🚨 **औपचारिक शिकायत दर्ज करना** (उदा. *"मैं शिकायत कैसे दर्ज करूँ?"*)
* 🏷️ **उत्पाद प्लान और कीमतें** (उदा. *"सब्सक्रिप्शन प्लान क्या हैं?"*)

*यदि मेरी स्वचालित प्रणाली आपके प्रश्न का उत्तर देने में असमर्थ है, तो कृपया मानव प्रतिनिधि से बात करने के लिए "सपोर्ट टिकट बनाएं" पर क्लिक करें।*`,
      sources: contextDocs
    };
  }

  // ----------------------------------------------------
  // TELUGU LANGUAGE TRANSLATIONS
  // ----------------------------------------------------
  if (language === 'te') {
    if (query.includes('refund') || query.includes('రీఫండ్') || query.includes('డబ్బు') || query.includes('క్యాన్సిల్') || query.includes('సొమ్ము')) {
      return {
        text: `నమస్తే! మీ **రీఫండ్ అభ్యర్థన** గురించి:
        
మా అధికారిక సమాచార నిధి ప్రకారం:
* మేము అన్ని ప్లాన్‌లపై (బేసిక్, ప్రొఫెషనల్ మరియు ఎంటర్‌ప్రైజ్) **30-రోజుల పూర్తి మనీ-బ్యాక్ గ్యారెంటీ**ని అందిస్తాము.
* రీఫండ్ కోరడానికి, దయచేసి **కస్టమర్ పోర్టల్** కు వెళ్ళి, **"సపోర్ట్ టికెట్ సృష్టించండి"** పై క్లిక్ చేసి, విభాగం **"Billing"** లేదా **"Refund Issue"** ఎంచుకుని వివరాలు సమర్పించండి.
* మా అకౌంట్స్ విభాగం **5 నుండి 10 పని దినాలలో** మీ సొమ్మును మీ ఒరిజినల్ కార్డ్ ఖాతాకు బదిలీ చేస్తుంది.

*రీఫండ్ లేదా సబ్‌స్క్రిప్షన్స్ గురించి మీకు ఇంకా ఏవైనా సందేహాలు ఉన్నాయా?*`,
        sources: contextDocs.filter(d => d.title.toLowerCase().includes('refund'))
      };
    }

    if (query.includes('delivery') || query.includes('ship') || query.includes('డెలివరీ') || query.includes('ఆర్డర్') || query.includes('ట్రాక్') || query.includes('ప్యాకేజీ')) {
      const matches = query.match(/ord-\d+/i);
      const orderCode = matches ? matches[0].toUpperCase() : 'ORD-1001';

      let trackingDetails = '';
      if (orderCode === 'ORD-1001') {
        trackingDetails = `\n\n**ORD-1001 కోసం లైవ్ ట్రాకింగ్ వివరాలు:**\n* **ఉత్పత్తి:** కేర్ బాట్ ఎంటర్‌ప్రైజ్ లైసెన్స్\n* **స్థితి:** 🚚 *డెలివరీ కోసం సిద్ధంగా ఉంది (Out for Delivery)* via USPS\n* **ట్రాకింగ్ నంబర్:** \`9400100000000000000000\`\n* **అంచనా సమయం:** ఈరోజు సాయంత్రం 5:00 లోపు`;
      } else if (orderCode === 'ORD-1002') {
        trackingDetails = `\n\n**ORD-1002 కోసం లైవ్ ట్రాకింగ్ వివరాలు:**\n* **ఉత్పత్తి:** బేసిక్ ప్లాన్ కస్టమ్ ఇంటిగ్రేషన్ కీ\n* **స్థితి:** ✅ *డెలివరీ చేయబడింది (Delivered)* via DHL\n* **డెలివరీ తేదీ:** 2026-05-30`;
      } else {
        trackingDetails = `\n\n**${orderCode} కోసం ట్రాకింగ్ శోధన ఫలితం:**\n* **స్థితి:** *ప్రక్రియలో ఉంది (Processing)*\n* **అంచనా సమయం:** రాబోయే 24-48 గంటల్లో షిప్పింగ్ చేయబడుతుంది.`;
      }

      return {
        text: `నమస్తే! నేను మీ **ఆర్డర్ & డెలివరీ ట్రాకింగ్** వివరాలు అందించగలను.
        
మా షిప్పింగ్ నిబంధనల ప్రకారం:
* మేము యూఎస్పీఎస్ (USPS), ఫెడెక్స్ (FedEx) మరియు డీహెచ్ఎల్ (DHL) ద్వారా అంతర్జాతీయంగా రవాణా చేస్తాము.
* దేశీయ ఆర్డర్లు **3-5 పని దినాలలో**, అంతర్జాతీయ ఆర్డర్లు **7-14 పని దినాలలో** చేరుతాయి.
* మా స్వయంచాలక ట్రాకింగ్ సిస్టమ్ ద్వారా మీ ఆర్డర్‌లను సులభంగా ట్రాక్ చేయవచ్చు.${trackingDetails}

*వేరొక ఆర్డర్ ఐడీ (ఉదాహరణకు ORD-1002) ట్రాక్ చేయడానికి ఆర్డర్ నంబర్ ను నమోదు చేయండి!*`,
        sources: contextDocs.filter(d => d.title.toLowerCase().includes('delivery') || d.title.toLowerCase().includes('track'))
      };
    }

    if (query.includes('complaint') || query.includes('ఫిర్యాదు') || query.includes('సమస్య') || query.includes('ఆలస్యం') || query.includes('కోపం')) {
      return {
        text: `మీకు కలిగిన అసౌకర్యానికి మేము నిజంగా క్షమాపణలు కోరుతున్నాము. మీ అభిప్రాయం మాకు ఎంతో విలువైనది, సమస్యను త్వరగా పరిష్కరించడానికి మేము కట్టుబడి ఉన్నాము.
        
అధికారిక ఫిర్యాదు నమోదు చేయడానికి:
1. **కస్టమర్ పోర్టల్** కు వెళ్ళండి.
2. **సపోర్ట్ టికెట్ సృష్టించండి** ఫారమ్‌కు వెళ్ళండి.
3. విభాగం **"Complaint"** ఎంచుకోండి.
4. ప్రాధాన్యత పరిష్కారం కోసం **"Lodge formal complaint"** బాక్స్ లో టిక్ మార్క్ పెట్టండి.

మీరు సమర్పించిన తర్వాత, మా సీనియర్ సపోర్ట్ మేనేజర్ **24 పని గంటలలో** మీ అభ్యర్థనను స్వయంగా పరిశీలించి పరిష్కారం పంపుతారు.`,
        sources: contextDocs.filter(d => d.title.toLowerCase().includes('complaint'))
      };
    }

    if (query.includes('product') || query.includes('price') || query.includes('ధర') || query.includes('రేటు') || query.includes('ప్లాన్') || query.includes('డబ్బులు')) {
      return {
        text: `నేను **కేర్ బాట్ AI (CareBot AI) – ఇంటెలిజెంట్ కస్టమర్ కేర్ అసిస్టెంట్** సబ్‌స్క్రిప్షన్ ప్లాన్ల వివరాలు తెలియజేస్తాను!
        
మేము మీ వ్యాపార అవసరాలకు తగినట్లుగా మూడు రకాల ప్లాన్‌లను అందిస్తున్నాము:
1. **బేసిక్ ($29/నెల)**: చిన్న వ్యాపారాలకు అనుకూలం. సాధారణ AI చాట్ మరియు టికెట్ సృష్టి ఫారమ్స్ ఉంటాయి.
2. **ప్రొఫెషనల్ ($79/నెల)**: ఎదుగుతున్న స్టార్టప్‌లకు తగినది. అనుకూలీకరించిన రోల్ లేఅవుట్‌లు మరియు ఇమెయిల్ హెచ్చరికలు ఉంటాయి.
3. **ఎంటర్‌ప్రైజ్ ($249/నెల)**: పూర్తి స్థాయి RAG సపోర్ట్, పైన్‌కోన్ సింక్ మరియు ప్రత్యేక అకౌంట్ మేనేజర్లు ఉంటారు.

*అన్ని ప్లాన్లు డార్క్ మరియు లైట్ థీమ్‌లను కలిగి ఉంటాయి.* ప్లాన్ల లింకులు కావాలంటే నాకు తెలియజేయండి!`,
        sources: contextDocs.filter(d => d.title.toLowerCase().includes('product') || d.title.toLowerCase().includes('faq'))
      };
    }

    // Default Telugu Greeting
    return {
      text: `నమస్తే! నేను **కేర్ బాట్ AI (CareBot AI)** సపోర్ట్ అసిస్టెంట్. 🤖

కస్టమర్ సేవల ఆటోమేషన్ కోసం నేను శిక్షణ పొందాను. మీరు నన్ను ఈ క్రింది విషయాలపై అడగవచ్చు:
* 💳 **రీఫండ్ విధానం & బిల్లింగ్** (ఉదా. *"నా రీఫండ్ ఎప్పుడు వస్తుంది?"*)
* 📦 **ఆర్డర్ ట్రాకింగ్ & డెలివరీ** (ఉదా. *"ORD-1001 ఆర్డర్ ట్రాక్ చేయండి"*)
* 🚨 **అధికారిక ఫిర్యాదు నమోదు** (ఉదా. *"నేను ఫిర్యాదు ఎలా నమోదు చేయాలి?"*)
* 🏷️ **ఉత్పత్తి ప్లాన్లు & ధరలు** (ఉదా. *"ప్లాన్ల వివరాలు ఏమిటి?"*)

*ఒకవేళ నా సిస్టమ్ మీ ప్రశ్నకు సరైన సమాధానం ఇవ్వలేకపోతే, మానవ ప్రతినిధితో మాట్లాడటానికి "సపోర్ట్ టికెట్ సృష్టించండి" పై క్లిక్ చేయండి.*`,
      sources: contextDocs
    };
  }

  // ----------------------------------------------------
  // ENGLISH (STANDARD DEFAULT)
  // ----------------------------------------------------
  // Combine matching context document texts
  const contextString = contextDocs.length > 0 
    ? contextDocs.map(d => `[Source: ${d.title}]\n${d.content}`).join('\n\n')
    : '';

  // 1. REFUND CHECKS
  if (query.includes('refund') || query.includes('money back') || query.includes('cancel subscription') || query.includes('billing')) {
    return {
      text: `Hello! I see you are asking about our **Refund Policy**. 
      
Based on our verified knowledge base:
* We offer a full **30-day money-back guarantee** on all plans (Basic, Professional, and Enterprise) for any unused items or billing cycles.
* To request a refund, please navigate to the **Customer Portal**, click **"Create Support Ticket"**, select the category **"Billing"** or **"Refund Issue"**, and supply your account info.
* Our accounts department will process the refund to your original payment card within **5 to 10 business days**.

*Is there anything else regarding billing or subscriptions I can help you with?*`,
      sources: contextDocs.filter(d => d.title.toLowerCase().includes('refund'))
    };
  }

  // 2. DELIVERY CHECKS
  if (query.includes('delivery') || query.includes('ship') || query.includes('track') || query.includes('order') || query.includes('package')) {
    const matches = query.match(/ord-\d+/i);
    const orderCode = matches ? matches[0].toUpperCase() : 'ORD-1001';

    let trackingDetails = '';
    if (orderCode === 'ORD-1001') {
      trackingDetails = `\n\n**Live Tracking Status for ORD-1001:**
* **Product:** CareBot Enterprise License
* **Status:** 🚚 *Out for Delivery* via USPS
* **Carrier Tracking:** \`9400100000000000000000\`
* **Est. Arrival:** Today, before 5:00 PM`;
    } else if (orderCode === 'ORD-1002') {
      trackingDetails = `\n\n**Live Tracking Status for ORD-1002:**
* **Product:** Basic Plan Custom Integration Key
* **Status:** ✅ *Delivered* via DHL
* **Delivered on:** 2026-05-30`;
    } else {
      trackingDetails = `\n\n**Tracking Search Result for ${orderCode}:**
* **Status:** *Processing*
* **Est. Dispatch:** Within 24-48 business hours.`;
    }

    return {
      text: `Hello! I can certainly assist you with **Order & Delivery Tracking**.

According to our shipping directives:
* We ship internationally using USPS, FedEx, and DHL.
* Domestic orders deliver in **3-5 business days**; international orders take **7-14 business days**.
* You can look up active packages using our automated **Order Tracking** integration.${trackingDetails}

*Feel free to supply a different order number (e.g., ORD-1002) to track it directly!*`,
      sources: contextDocs.filter(d => d.title.toLowerCase().includes('delivery') || d.title.toLowerCase().includes('track'))
    };
  }

  // 3. COMPLAINTS CHECKS
  if (query.includes('complaint') || query.includes('complain') || query.includes('bad support') || query.includes('poor service') || query.includes('delay')) {
    return {
      text: `We are truly sorry to hear that you've experienced an issue. Your feedback is extremely important, and we are committed to making things right.

To lodge a formal customer complaint:
1. Go to the **Customer Portal**.
2. Click **Create Support Ticket** or scroll down to our ticket form.
3. Choose the category **"Complaint"**.
4. Check the **"Lodge formal complaint"** option box to ensure priority escalation.

Once submitted, our senior support manager will personally review your logs and respond within **24 business hours**. We sincerely apologize for any inconvenience caused.`,
      sources: contextDocs.filter(d => d.title.toLowerCase().includes('complaint'))
    };
  }

  // 4. PRODUCT / PRICE DETAILS
  if (query.includes('product') || query.includes('price') || query.includes('tier') || query.includes('subscription') || query.includes('cost') || query.includes('carebot')) {
    return {
      text: `I'd love to share more about **CareBot AI – Intelligent Customer Care Assistant**!

We offer three flexible SaaS pricing plans tailored to your team:
1. **Basic ($29/mo)**: Ideal for small businesses. Includes standard AI chats and ticket creation forms.
2. **Professional ($79/mo)**: Ideal for growing startups. Includes custom role layouts and automated email alerts.
3. **Enterprise ($249/mo)**: Full vector-matching RAG support, Pinecone sync, and dedicated account managers.

*All tiers feature complete Light/Dark styling, responsive UI elements, and strict JWT role guarding.* Let me know if you would like pricing links!`,
      sources: contextDocs.filter(d => d.title.toLowerCase().includes('product') || d.title.toLowerCase().includes('faq'))
    };
  }

  // 5. DYNAMIC CONVERSATIONAL GREETINGS (e.g. "hi man", "hello")
  if (query.includes('hi') || query.includes('hello') || query.includes('hey') || query.includes('yo') || query.includes('namaste')) {
    if (language === 'hi') {
      return {
        text: `नमस्ते! मैं **केयरबॉट एआई** हूँ। मैं अभी ऑफलाइन मोड में हूँ। आज मैं आपकी क्या सहायता कर सकता हूँ?`,
        sources: []
      };
    } else if (language === 'te') {
      return {
        text: `నమస్తే! నేను **కేర్ బాట్ AI** ని. నేను ప్రస్తుతం ఆఫ్లైన్ మోడ్ లో ఉన్నాను. ఈరోజు నేను మీకు ఎలా సహాయం చేయగలను?`,
        sources: []
      };
    } else {
      return {
        text: `Hello! I am **CareBot AI**. I am currently running in Offline RAG Fallback mode. How can I assist you today?`,
        sources: []
      };
    }
  }

  // 6. UTILITY QUESTIONS (e.g. "what is the use of you", "who are you")
  if (query.includes('who are you') || query.includes('use of you') || query.includes('what do you do') || query.includes('purpose') || query.includes('help')) {
    if (language === 'hi') {
      return {
        text: `मैं **केयरबॉट एआई** हूँ, आपका सहायक! मैं आटोमेटिक रिफंड विवरण, आर्डर ट्रैकिंग, शिकायत दर्ज करने और प्लान की कीमतें बताने में सक्षम हूँ।`,
        sources: []
      };
    } else if (language === 'te') {
      return {
        text: `నేను **కేర్ బాట్ AI** కస్టమర్ కేర్ అసిస్టెంట్ ని. నేను ఆర్డర్ ట్రాకింగ్, రీఫండ్ గైడ్లైన్స్, ఫిర్యాదుల నమోదు మరియు ప్లాన్ల వివరాలను అందించగలను.`,
        sources: []
      };
    } else {
      return {
        text: `I am **CareBot AI**, your intelligent support assistant! I am trained to handle customer operations:
* 📦 **Logistics Tracker**: Provide shipment tracking updates.
* 💳 **Billing & Refunds**: Explain refund policies and processing times.
* 🚨 **Complaint System**: Assist in submitting high-priority tickets.
* 🏷️ **Pricing Tiers**: Display professional or enterprise support plans.`,
        sources: []
      };
    }
  }

  // 7. DEFAULT WELCOME GREETING
  return {
    text: `Hello there! I am **CareBot AI**, your dedicated assistant. 🤖

I am trained to help you automate customer operations. You can ask me questions about:
* 💳 **Refund Policy & Billing** (e.g., *"What is your refund policy?"*)
* 📦 **Order Logistics & Tracking** (e.g., *"Can you track ORD-1001?"*)
* 🚨 **Filing Formal Complaints** (e.g., *"How do I file a complaint?"*)
* 🏷️ **Product Tiers & Features** (e.g., *"What subscription plans do you offer?"*)

*If my neural matching system is ever unable to resolve your inquiry, please click "Create Support Ticket" to route to a human agent.*`,
    sources: contextDocs
  };
};

/**
 * Orchestrates AI Response Generation.
 * Incorporates RAG by fetching MongoDB knowledge matches and routing them to OpenAI or local NLP engine.
 * Supports multi-language codes (en, hi, te) dynamically.
 */
const getAIResponse = async (userMessage, history = [], language = 'en') => {
  let contextDocs = [];
  try {
    // 1. Run Semantic RAG Query
    contextDocs = await queryKnowledgeBase(userMessage, 2);

    // 2. If OpenAI API Key is registered, execute real ChatCompletion
    if (openaiInstance) {
      console.log(`Sending prompt to OpenAI API with RAG context in language: ${language}...`);
      
      let langDirective = 'Respond in English.';
      if (language === 'hi') {
        langDirective = 'You MUST respond ONLY in Hindi (हिंदी) language. Translate RAG terms appropriately.';
      } else if (language === 'te') {
        langDirective = 'You MUST respond ONLY in Telugu (తెలుగు) language. Translate RAG terms appropriately.';
      }

      const systemContext = contextDocs.length > 0
        ? `Use the following business guidelines to answer the user's question:\n${contextDocs.map(d => d.content).join('\n')}`
        : 'You are CareBot AI, a helpful, professional customer assistant. Be brief and professional.';

      const chatHistory = history.map(h => ({
        role: h.sender === 'user' ? 'user' : 'assistant',
        content: h.text
      }));

      const response = await openaiInstance.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: `${systemContext}\n\n${langDirective}\n\nStrictly follow role constraints. Keep answers structured in Markdown formatting.` },
          ...chatHistory,
          { role: 'user', content: userMessage }
        ],
        temperature: 0.7,
      });

      return {
        text: response.choices[0].message.content,
        sources: contextDocs
      };
    }

    // 3. Fallback to local NLP matcher if no key is present
    console.log(`Running on local NLP rule-matching engine (RAG context fetched, language: ${language})...`);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(generateLocalNLPResponse(userMessage, contextDocs, language));
      }, 600); // Quick natural delay
    });
  } catch (error) {
    console.error('Error generating AI response with OpenAI. Falling back to local RAG engine:', error.message);
    
    // Graceful fallback to local RAG NLP engine so the application remains 100% operational!
    const localResult = generateLocalNLPResponse(userMessage, contextDocs, language);
    return {
      text: `ℹ️ **[Local RAG Offline Fallback]**\n\n${localResult.text}`,
      sources: contextDocs
    };
  }
};

module.exports = { getAIResponse };
