
const emailTool = {
  type: "function",
  function: {
    name: "send_email",
    description:
      "Send an email to a recipient. Use this tool only when the user explicitly asks to send an email, not when they only ask to draft or compose one.",
    parameters: {
      type: "object",
      properties: {
        to: {
          type: "string",
          description: "Recipient email address",
        },
        subject: {
          type: "string",
          description: "Subject of the email",
        },
        text: {
          type: "string",
          description: "Plain text body of the email",
        },
      },
      required: ["to", "subject", "text"],
      additionalProperties: false,
    },
  },
};

export default emailTool;
