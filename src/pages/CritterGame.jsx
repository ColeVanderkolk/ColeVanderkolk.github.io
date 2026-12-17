import gameUrl from '../components/crittergame/CritterGame.html?url';

export default function CritterGamePage() {
    return (
        <iframe
            title="Critter Game"
            src={gameUrl}
            style={{ display: 'block', width: '100%', height: '100vh', border: 0 }}
        />
    );
}
