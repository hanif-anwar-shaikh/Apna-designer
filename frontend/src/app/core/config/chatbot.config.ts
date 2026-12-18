export type ChatbotStepKey = 'service' | 'propertyType' | 'budget' | 'name' | 'phone' | 'done';

export interface ChatbotStepConfig {
  readonly key: Exclude<ChatbotStepKey, 'done'>;
  readonly prompt: string;
  readonly helper: string;
  readonly inputType: 'quick-reply' | 'text' | 'tel';
  readonly placeholder?: string;
  readonly options?: readonly string[];
}

export const CHATBOT_CONFIG = {
  assistantName: 'Apna designer Desk',
  subtitle: 'Mumbai Interior Concierge · Replies instantly',
  welcomeGreeting:
    'Namaste! Welcome to Apna designer, Mumbai. Answer 5 quick steps to save your project brief and open a prefilled WhatsApp chat with our senior designer.',
  whatsappNumber: '918652871374',
  steps: [
    {
      key: 'service',
      prompt: 'Which interior service are you exploring?',
      helper: 'Pick one option below to begin:',
      inputType: 'quick-reply',
      options: [
        'Residential Full Home',
        'Modular Kitchen',
        'Bedroom Design',
        'Living Room Design',
        'Commercial Interiors',
        'Office Interiors',
      ],
    },
    {
      key: 'propertyType',
      prompt: 'What type of property is this for?',
      helper: 'Select your property configuration:',
      inputType: 'quick-reply',
      options: [
        '1 BHK / Studio',
        '2 BHK Apartment',
        '3 BHK Apartment',
        '4 BHK / Penthouse / Villa',
        'Retail / Studio Space',
        'Corporate Office',
      ],
    },
    {
      key: 'budget',
      prompt: 'What is your comfortable interior budget?',
      helper: 'Choose an approximate range:',
      inputType: 'quick-reply',
      options: [
        'Under ₹5 Lakhs',
        '₹5L – ₹12 Lakhs',
        '₹12L – ₹25 Lakhs',
        '₹25L – ₹50 Lakhs',
        '₹50 Lakhs+',
        'Need Estimate First',
      ],
    },
    {
      key: 'name',
      prompt: 'May I have your good name?',
      helper: 'Enter your full name (minimum 2 characters):',
      inputType: 'text',
      placeholder: 'e.g., Aarav Sharma',
    },
    {
      key: 'phone',
      prompt: 'Your WhatsApp / phone number so our Mumbai team can connect?',
      helper: 'Enter a 10-digit mobile number or +91 number:',
      inputType: 'tel',
      placeholder: '+91 98200 12345',
    },
  ] as readonly ChatbotStepConfig[],
  completionMessage:
    'Perfect! Your design brief is saved. Tap below if WhatsApp did not open automatically.',
} as const;
