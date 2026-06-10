import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

const isTestMode = process.env.STRIPE_SECRET_KEY?.includes('test');
const stripe = isTestMode ? null : new Stripe(process.env.STRIPE_SECRET_KEY);

export const createPayoutIntent = async (amount, userId) => {
  try {
    if (isTestMode) {
      // Mock Stripe response for testing
      return {
        id: `pi_test_${Date.now()}`,
        amount: Math.round(amount),
        currency: 'usd',
        status: 'succeeded',
        client_secret: `pi_test_secret_${Date.now()}`,
        metadata: {
          userId: userId.toString(),
        },
      };
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency: 'usd',
      metadata: {
        userId: userId.toString(),
      },
    });

    return paymentIntent;
  } catch (error) {
    console.error('Stripe error:', error.message);
    // In test mode, return mock response instead of throwing
    if (isTestMode) {
      return {
        id: `pi_test_${Date.now()}`,
        amount: Math.round(amount),
        currency: 'usd',
        status: 'succeeded',
        client_secret: `pi_test_secret_${Date.now()}`,
        metadata: {
          userId: userId.toString(),
        },
      };
    }
    throw error;
  }
};

export const confirmPayment = async (paymentIntentId) => {
  try {
    if (isTestMode) {
      // Always return success in test mode
      return true;
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    return paymentIntent.status === 'succeeded';
  } catch (error) {
    console.error('Stripe error:', error);
    // In test mode, assume success
    if (isTestMode) {
      return true;
    }
    throw error;
  }
};
