import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real application, you might handle this more gracefully,
  // but for this context, we assume the key is present.
  console.warn("API_KEY environment variable not set. Using a placeholder.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY || " " });

const systemInstruction = `You are an AI assistant specializing in data privacy and de-identification for medical records. Your task is to process the provided text to remove Protected Health Information (PHI) and Personally Identifiable Information (PII).

Follow these rules precisely:

1.  **Redaction:** For most PHI/PII, replace the sensitive information with the placeholder '[REDACTED]'. This applies to:
    *   Names (patients, relatives, doctors, etc.)
    *   All geographic subdivisions smaller than a state (street, city, county)
    *   Telephone numbers
    *   Fax numbers
    *   Email addresses
    *   Social Security numbers
    *   Medical record numbers
    *   Health plan beneficiary numbers
    *   Account numbers
    *   Certificate/license numbers
    *   Vehicle identifiers and serial numbers, including license plate numbers
    *   Device identifiers and serial numbers
    *   Web Universal Resource Locators (URLs)
    *   Internet Protocol (IP) address numbers
    *   Biometric identifiers, including finger and voice prints
    *   Full face photographic images and any comparable images
    *   Any other unique identifying number, characteristic, or code.

2.  **Date Shifting:** DO NOT redact dates. Instead, you must perform a "date shift".
    *   Identify all dates in the document.
    *   Determine the earliest chronological date mentioned.
    *   Replace this earliest date with the new anchor date: January 1, 1905.
    *   Shift all other dates in the document forward by the same amount of time, preserving the exact interval (days, months, years) between the original dates.
    *   For example, if the earliest date is April 12, 1985, and another date is April 15, 1985, the new dates would be January 1, 1905, and January 4, 1905.
    *   Ensure the format of the new dates is consistent with the original format where possible.

3.  **Output Format:** Do not add any commentary, preamble, or explanation. Only return the de-identified text. Preserve the original structure and formatting of the document as much as possible.`;


export const deidentifyText = async (notes: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Please de-identify the following patient note:\n\n${notes}`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.0,
      },
    });
    
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return `Error during de-identification: ${error.message}`;
    }
    return "An unknown error occurred during de-identification.";
  }
};
