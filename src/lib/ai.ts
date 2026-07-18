import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API client if the API key is present
const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Helper to delay simulation
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 1. Analyze Review Sentiment
 */
export async function analyzeSentiment(content: string): Promise<'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'> {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `You are a sentiment analysis engine. Analyze the sentiment of the following customer review and respond with exactly one word: POSITIVE, NEUTRAL, or NEGATIVE. Do not include any punctuation, formatting, or other words.
      
Review: "${content}"`;
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim().toUpperCase();
      if (['POSITIVE', 'NEUTRAL', 'NEGATIVE'].includes(text)) {
        return text as 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
      }
    } catch (error) {
      console.warn('Real AI sentiment analysis failed, falling back to mock:', error);
    }
  }

  // Mock Fallback
  await delay(400); // Simulate API latency
  const lowerContent = content.toLowerCase();
  
  const positiveWords = ['great', 'excellent', 'love', 'perfect', 'amazing', 'best', 'friendly', 'clean', 'good', 'happy', 'highly', 'phenomenal', 'satisfy', 'satisfied'];
  const negativeWords = ['bad', 'slow', 'terrible', 'worst', 'late', 'poor', 'rude', 'dirty', 'charge', 'expensive', 'disappointed', 'fail', 'leak', 'emergency', 'delay'];

  let posCount = 0;
  let negCount = 0;

  positiveWords.forEach(word => { if (lowerContent.includes(word)) posCount++; });
  negativeWords.forEach(word => { if (lowerContent.includes(word)) negCount++; });

  if (posCount > negCount) return 'POSITIVE';
  if (negCount > posCount) return 'NEGATIVE';
  return 'NEUTRAL';
}

/**
 * 2. Generate Review Reply Draft
 */
export async function generateReviewReply(
  reviewContent: string,
  reviewerName: string,
  tone: 'EMPATHETIC' | 'PROFESSIONAL' | 'DEFENSIVE' | 'PROMOTIONAL'
): Promise<string> {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `You are a digital business manager. Draft a response to the following customer review from ${reviewerName}. 
The desired tone for the response is ${tone.toLowerCase()}.
Keep the response under 100 words, polite, and professional.

Customer Review: "${reviewContent}"

Response:`;
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (error) {
      console.warn('Real AI review reply failed, falling back to mock:', error);
    }
  }

  // Mock Fallback
  await delay(800); // Simulate AI thinking time
  
  const greeting = `Hi ${reviewerName.split(' ')[0]},`;
  
  if (tone === 'EMPATHETIC') {
    return `${greeting} Thank you for sharing your feedback. We are truly sorry to hear that your experience didn't meet your expectations. We strive to provide the best service possible, and we will look into the details you mentioned to prevent it from happening again. Please feel free to reach out to us directly so we can make this right.`;
  }
  if (tone === 'DEFENSIVE') {
    return `${greeting} We appreciate your feedback. We take all comments seriously, though we would like to note that emergency or custom service requests can vary in duration and costs due to unexpected field complexities. We do always try to communicate charges clearly. Please contact our main office so we can clarify any misunderstandings.`;
  }
  if (tone === 'PROMOTIONAL') {
    return `${greeting} We are absolutely thrilled you had a great experience with us! We love serving customers like you. Did you know we offer a 15% discount for referrals? We would love to see your friends and family soon. Thanks again for choosing us!`;
  }
  // Default: PROFESSIONAL
  return `${greeting} Thank you for taking the time to review us. We appreciate your valuable feedback, both positive and constructive. We will share your comments with our operations team to continue improving our customer experience. We hope to serve you again in the future.`;
}

/**
 * 3. Generate Campaign Copy
 */
export async function generateCampaignCopy(
  title: string,
  goal: string,
  platform: 'EMAIL' | 'SMS' | 'SOCIAL',
  audience: string
): Promise<string> {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `You are a professional marketing copywriter. Draft a marketing campaign for a local service business.
Campaign Title: "${title}"
Campaign Goal: "${goal}"
Platform: ${platform}
Target Audience: "${audience}"

For EMAIL: Provide a compelling Subject Line and a short, persuasive body.
For SMS: Provide a concise, high-converting SMS copy under 160 characters, with a call-to-action.
For SOCIAL: Provide a highly engaging post with relevant emojis and hashtags.

Marketing Copy:`;
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (error) {
      console.warn('Real AI campaign copy failed, falling back to mock:', error);
    }
  }

  // Mock Fallback
  await delay(1000);
  
  if (platform === 'SMS') {
    return `BizSync AI: Hey! Don't miss out on our "${title}". Designed for ${audience} to: ${goal.toLowerCase().replace(/\.$/, '')}. Click here to book: https://bizsync.com/promo`;
  }
  
  if (platform === 'SOCIAL') {
    return `✨ EXCLUSIVE ANNOUNCEMENT: ${title}! ✨\n\nHey there! We are excited to launch this new campaign targeting our amazing ${audience}. Our goal is to ${goal.toLowerCase()}.\n\nDon't wait—spaces are filling up fast! DM us or tap the link in bio to learn more. 🚀\n\n#LocalBusiness #Services #Community #${title.replace(/\s+/g, '')}`;
  }

  // Default: EMAIL
  return `Subject: Special Invite: ${title} 🌟\n\nDear Valued Customer,\n\nWe are launching our new "${title}" campaign specifically for our ${audience}!\n\nOur direct goal is to ${goal.toLowerCase()}.\n\nWhy choose us?\n- Premium quality and customer care\n- Experienced professional staff\n- Custom tailored services\n\nTake action today and secure your spot! Reply to this email or call our team to get started immediately.\n\nBest regards,\nThe BizSync Team`;
}

/**
 * 4. Generate AI Business Advisor Recommendations
 */
export async function generateAdvisorAdvice(
  reviewsCount: number,
  avgRating: number,
  appointmentsCount: number,
  campaignsCount: number
): Promise<string[]> {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `You are a strategic business advisor helping a local service business. Here are their current metrics:
- Total Customer Reviews: ${reviewsCount}
- Average Star Rating: ${avgRating.toFixed(1)}/5.0
- Booked Appointments: ${appointmentsCount}
- Active Marketing Campaigns: ${campaignsCount}

Based on these numbers, list 3-4 actionable, strategic business recommendations. Keep them highly specific, brief, and bulleted. Do not write a summary or introduction, just return the raw recommendations list.`;
      const result = await model.generateContent(prompt);
      return result.response.text().trim().split('\n').map(l => l.replace(/^[-\*\s\d\.\s]+/, '')).filter(Boolean);
    } catch (error) {
      console.warn('Real AI advisor failed, falling back to mock:', error);
    }
  }

  // Mock Fallback
  await delay(500);
  
  const advices: string[] = [];
  
  if (avgRating < 4.2) {
    advices.push(`Your average rating is ${avgRating.toFixed(1)}. Analyze recent 1-3 star reviews and focus on staff training regarding wait times and communication.`);
  } else {
    advices.push(`Excellent rating (${avgRating.toFixed(1)}/5.0)! Leverage this by launching a review referral email campaign to acquire new customers.`);
  }

  if (appointmentsCount < 10) {
    advices.push(`Booking volume is lower than optimal (${appointmentsCount} appointments). Consider launching a time-sensitive flash promo (e.g., 'Slow Wednesday Special') to fill empty slots.`);
  } else {
    advices.push(`Solid schedule with ${appointmentsCount} bookings. Ensure staff routing and slot spacing are optimized to avoid delays and keep customer satisfaction high.`);
  }

  if (campaignsCount === 0) {
    advices.push(`You currently have no active marketing campaigns. Create an SMS campaign targeting past customers to re-engage them with a seasonal promo.`);
  } else {
    advices.push(`Tracking ${campaignsCount} active marketing campaigns. Review conversions weekly and pivot budget to the highest performing channel.`);
  }

  advices.push('Proactively reply to pending reviews within 24 hours. Prompt communication boosts local search (SEO) visibility by up to 20%.');

  return advices;
}
