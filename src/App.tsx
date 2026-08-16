import { SettingsProvider } from "./lib/settings";
import { BrowserShell } from "./components/browser/BrowserShell";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SettingsProvider>
        <BrowserShell />
      </SettingsProvider>
    </QueryClientProvider>
  );
}

export default App;
