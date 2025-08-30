import DeckMap from "../features/map/DeckMap";
import Fab from "../components/Fab";
import {useApp} from "../app/providers/AppProvider";

export default function Home() {
  const {showToast} = useApp();
  return (
    <div className="relative w-screen h-screen">
      <DeckMap />
      <Fab onClick={() => showToast("FAB clicked!")}>+</Fab>
    </div>
  );
}
