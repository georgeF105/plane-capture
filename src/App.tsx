import {AppProvider} from "./app/providers/AppProvider";
import {DeckProvider} from "./app/providers/DeckProvider";
import {LocationProvider} from "./app/providers/LocationProvider";
import Home from "./pages/Home";

function App() {
  return (
    <AppProvider>
      <LocationProvider>
        <DeckProvider>
          <Home />
        </DeckProvider>
      </LocationProvider>
    </AppProvider>
  );
}

export default App;
