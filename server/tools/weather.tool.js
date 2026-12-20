const weatherTool = {
  type: "function",

  function: {
    name: "get_weather",

    description:
      "Get current weather conditions for a given city. Use this tool whenever the user asks about current weather or current temperature.",

    parameters: {
      type: "object",

      properties: {
        city: {
          type: "string",
          description: "City name, for example Surat or London",
        },
      },

      required: ["city"],
      additionalProperties: false,
    },
  },
};

export default weatherTool;
