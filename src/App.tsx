import {AppProvider} from "./app/providers/AppProvider";
import {DeckProvider} from "./app/providers/DeckProvider";
import Home from "./pages/Home";

function App() {
  return (
    <AppProvider>
      <DeckProvider>
        <Home />
      </DeckProvider>
    </AppProvider>
  );
}

export default App;
