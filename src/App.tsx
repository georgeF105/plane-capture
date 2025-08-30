import {AppProvider} from "./app/providers/AppProvider";
import {DeckProvider} from "./app/providers/DeckProvider";
import {LocationProvider} from "./app/providers/LocationProvider";
import {CameraProvider} from "./app/providers/CameraProvider";
import Home from "./pages/Home";

function App() {
  return (
    <AppProvider>
      <LocationProvider>
        <CameraProvider>
          <DeckProvider>
            <Home />
          </DeckProvider>
        </CameraProvider>
      </LocationProvider>
    </AppProvider>
  );
}

export default App;
