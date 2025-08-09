
const additionalServicesOptions = [
    {
        category: "Voice & Calling Solutions",
        options: [
            { id: "tollFree", label: "Toll-Free Number (1800 series)", description: "Free-to-call number for customers" },
            { id: "virtualNumber", label: "Virtual Number", description: "Route calls from one number to multiple agents" },
            { id: "aiCallingAgent", label: "AI Calling Agent / Auto Dialer", description: "Automatic calling system" },
            { id: "click2Call", label: "Click2Call Service", description: "Instant calls from your Website/CRM" },
            { id: "sipTrunk", label: "SIP Trunk / PRI Lines", description: "High volume calling lines" },
            { id: "autoReceptionist", label: "Auto Receptionist (IVR)", description: "Menu-based call routing" },
            { id: "callRecording", label: "Call Recording & Analytics", description: "Call records and performance reports" },
        ]
    },
    {
        category: "Messaging & Engagement",
        options: [
            { id: "bulkSMS", label: "Bulk SMS", description: "Promotions, alerts, OTPs" },
            { id: "whatsappAPI", label: "WhatsApp Business API", description: "Auto WhatsApp messaging" },
            { id: "chatbot", label: "Chatbot Integration", description: "24x7 auto-reply bot" },
            { id: "voiceBlasts", label: "Voice Blasts / IVR Campaigns", description: "Mass recorded calls" },
            { id: "emailCampaigns", label: "Email Campaign Tools", description: "Mass marketing emails" },
        ]
    },
    {
        category: "Connectivity & Internet",
        options: [
            { id: "leasedLine", label: "Internet Leased Line (ILL)", description: "Dedicated high-speed internet" },
            { id: "mplsVpn", label: "MPLS VPN", description: "Secure multi-branch connectivity" },
            { id: "sdWan", label: "SD-WAN Solutions", description: "Smart network routing" },
            { id: "cloudFirewall", label: "Cloud Firewall & Security", description: "Cyber attack protection" },
        ]
    },
    {
        category: "Mobility Solutions",
        options: [
            { id: "corporatePostpaid", label: "Corporate Postpaid Connections", description: "Employee postpaid SIMs" },
            { id: "vipNumbers", label: "VIP & Premium Numbers", description: "Easy-to-remember numbers" },
            { id: "mdm", label: "Enterprise Mobility Management (MDM)", description: "Device control & security" },
            { id: "internationalRoaming", label: "International Roaming Packs", description: "Affordable roaming for travel" },
            { id: "ottBundles", label: "OTT Bundles", description: "Disney+ Hotstar, SonyLIV etc." },
        ]
    },
    {
        category: "IoT & Smart Solutions",
        options: [
            { id: "vehicleTracking", label: "Vehicle Tracking (IoT)", description: "Real-time fleet tracking" },
            { id: "smartMetering", label: "Smart Metering", description: "Energy/water monitoring" },
            { id: "remoteSurveillance", label: "Remote Surveillance", description: "Cloud-connected CCTV" },
        ]
    },
    {
        category: "Cloud & Data Center",
        options: [
            { id: "colocation", label: "Colocation Services", description: "Secure data center hosting" },
            { id: "cloudHosting", label: "Cloud Hosting & Backup", description: "Secure cloud storage & backup" },
            { id: "dataAnalytics", label: "Data Analytics Tools", description: "Business insights & reports" },
        ]
    }
];

export const allServiceOptions = additionalServicesOptions.flatMap(group => group.options);

export default additionalServicesOptions;
