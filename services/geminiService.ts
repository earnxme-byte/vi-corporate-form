
import { GoogleGenAI, Type } from "@google/genai";
import type { IFormData } from "../types";
import { allServiceOptions } from '../data/services';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might want to handle this more gracefully.
  // For this example, we assume it's always available.
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        summary: {
            type: Type.STRING,
            description: "A concise summary of the corporate connection request for a sales agent. Highlight key details like company name, number of SIMs, urgency, and any special requirements. Also list any other services the client is interested in."
        },
        emailDraft: {
            type: Type.STRING,
            description: "A polite, professional draft email to the contact person (using their name) confirming receipt of their request. Mention the company name and number of SIMs requested. End by stating an agent will contact them shortly."
        }
    },
    required: ["summary", "emailDraft"]
};

const serviceIdToLabelMap = new Map(allServiceOptions.map(opt => [opt.id, opt.label]));

export const generateLeadSummary = async (formData: IFormData): Promise<{ summary: string; emailDraft: string }> => {
    
    const interestedServices = Object.entries(formData.additionalServices)
        .filter(([, isSelected]) => isSelected)
        .map(([serviceKey]) => serviceIdToLabelMap.get(serviceKey) || serviceKey)
        .join(', ');

    const prompt = `
        A potential corporate client has submitted a request for VI postpaid connections.
        Please analyze the following data and generate a concise summary for the sales agent and a draft follow-up email for the customer.

        Form Data:
        - Company Name: ${formData.companyName || 'N/A'}
        - Industry: ${formData.industry || 'N/A'}
        - Contact Person: ${formData.fullName}
        - Contact Number: ${formData.contactNumber}
        - Contact Email: ${formData.email}
        - Number of SIMs Required: ${formData.simsRequired}
        - Preferred Plan: ${formData.preferredPlan || 'N/A'}
        - Purpose of Usage: 
            - Staff: ${formData.usagePurpose.staff ? 'Yes' : 'No'}
            - Sales: ${formData.usagePurpose.sales ? 'Yes' : 'No'}
            - Field Ops: ${formData.usagePurpose.fieldOps ? 'Yes' : 'No'}
            - Other: ${formData.usagePurpose.other ? `Yes (${formData.otherPurpose})` : 'No'}
        - Urgency: ${formData.urgency}
        - Current Provider: ${formData.currentProvider || 'N/A'}
        - Reason for Switching: ${formData.reasonForSwitching || 'N/A'}
        - Special Requirements: ${formData.specialRequirements || 'N/A'}
        - Additional Services Interest: ${interestedServices || 'None specified'}

        Based on this data, provide a JSON object with two keys: "summary" and "emailDraft".
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.5,
            },
        });

        const jsonText = response.text.trim();
        const parsedResponse = JSON.parse(jsonText);
        
        if (parsedResponse.summary && parsedResponse.emailDraft) {
            return parsedResponse;
        } else {
            throw new Error("Invalid JSON structure received from API.");
        }

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate summary from AI service.");
    }
};
