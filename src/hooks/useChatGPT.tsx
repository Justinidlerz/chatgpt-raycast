import { getPreferenceValues } from "@raycast/api";
import { Configuration, OpenAIApi } from "openai";
import { useMemo } from "react";

type AuthProvider = "apiKey" | "oauth";

interface AuthPreferences {
  authProvider?: AuthProvider;
  api?: string;
  oauthAccessToken?: string;
}

export interface ChatGPTClient {
  client: OpenAIApi;
  isReady: boolean;
  authProvider: AuthProvider;
}

export function useChatGPT(): ChatGPTClient {
  const prefs = getPreferenceValues<AuthPreferences>();

  return useMemo(() => {
    const authProvider = prefs.authProvider ?? "apiKey";

    // We branch authentication here so both legacy API key and ChatGPT OAuth are supported.
    const config =
      authProvider === "oauth"
        ? new Configuration({ accessToken: prefs.oauthAccessToken })
        : new Configuration({ apiKey: prefs.api });

    const client = new OpenAIApi(config);
    const isReady = authProvider === "oauth" ? Boolean(prefs.oauthAccessToken) : Boolean(prefs.api);

    return { client, isReady, authProvider };
  }, [prefs.authProvider, prefs.api, prefs.oauthAccessToken]);
}
