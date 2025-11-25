import CardTable from '@/components/CardTable';
import {useState, useEffect} from 'react';
import { beginAsyncEvent } from 'react-native/Libraries/Performance/Systrace';

export interface Card {
    id: string;
    suit: string;
    rank: string;
}

export interface PlayedCard extends Card{
    playerIndex: number;
}

export interface GameState {
    players: Player[];
    currentPlayer: number;
    phase: 'bidding' | 'playing' | 'scoring';
    currentTrick: PlayedCard[];
    deck: Card[];
    roundNumber: number;
    scores: number[];
    gameOver: boolean;
}

export interface Player {
    id: string;
    name: string;
    hand: Card[];
    bid: number;
    tricks: number;
    isHuman: boolean;
}


export function useGameState () {
    const [gameState, setGameState] = useState<GameState>({
        players: [],
        currentPlayer: 0,
        phase: 'bidding',
        currentTrick: [],
        deck: [],
        roundNumber: 1,
        scores: [0,0],
        gameOver: false,
    });

    //Start a game with 4 players (1 human 3 AI)
    const initializeGame = () => {
        const players: Player[] = [
            {id: 'player', name: 'You', hand: [], bid: 0, tricks: 0, isHuman: true},
            {id: 'ai1', name: 'Teet', hand: [], bid: 0, tricks: 0, isHuman: false},
            {id: 'ai2', name: 'Nova', hand: [], bid: 0, tricks: 0, isHuman: false},
            {id: 'ai3', name: 'Beans', hand: [], bid: 0, tricks: 0, isHuman: false},
        ];

        const deck = createAndShuffleDeck();
        const dealtHands = dealCards (deck);

        setGameState({
            players: players.map((player, index) => ({
                ...player,
                hand: dealtHands[index],
            })),
            currentPlayer: 0,
            phase: 'bidding',
            currentTrick: [],
            deck,
            roundNumber: 1,
            scores: [0,0],
            gameOver: false,
        });
    };

    //Create the deck then shuffle

    const createAndShuffleDeck = (): Card[] => {
        const suits = ['spade', 'heart', 'club', 'diamond'];
        const ranks = ['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King', 'Ace'];
        const jokers = [
            {id: 'S-15', suit: 'spade', rank: 'BigJoker'},
            {id: 'S-14', suit: 'spade', rank: 'LittleJoker'}
        ];

        const deck : Card[] = [];

        suits.forEach(suit => {
            ranks.forEach((rank, index) => {
                deck.push({
                    id: `${suit.charAt(0).toUpperCase()}-${index + 1}`,
                    suit,
                    rank
                });
            });
        });
        
        deck.push(...jokers);

        // shuffle deck
        for (let i = deck.length - 1; i > 0 ; i--){
            const j = Math.floor(Math.random() * (i +1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        return deck;
    };

    //Deal Cards

    const dealCards = (deck: Card []): Card[][] => {
        const hands: Card [][] = [[], [], [],[]];

        for (let i = 0; i < 52; i++) {
            hands[i % 4].push(deck[i]);
        }
        return hands;
    };

    //Player Bidding

    const makeBid = (playerIndex: number, bid:  number) => {
        setGameState(prev => {
            const newPlayers = [...prev.players];
            newPlayers[playerIndex].bid = bid;

            //Check if all players have made a bid

            const allBidsIn = newPlayers.every(player => player.bid > 0);

            return {
                ...prev,
                players: newPlayers,
                phase: allBidsIn ? 'playing' : 'bidding',
                currentPlayer: allBidsIn ? 0 : (playerIndex + 1) % 4,
            };
        });
    };

    //play card

    const playCard = (playerIndex: number, card: Card) => {
        setGameState(prev => {
            const newPlayers = [...prev.players];
            const newCurrentTrick = [...prev.currentTrick];

            //Remove card from the player's hand
            newPlayers[playerIndex].hand = newPlayers[playerIndex].hand.filter(c => c.id !== card.id);
            
            //add card to the trick on the table
            newCurrentTrick.push({ ...card, playerIndex});

            if (newCurrentTrick.length === 4) {
                const winner = determineTrickWinner(newCurrentTrick);
                newPlayers[winner].tricks++;

                return {
                    ...prev,
                    players: newPlayers,
                    currentPlayer: winner,
                    currentTrick: [],
                    phase: newPlayers[0].hand.length === 0 ? 'scoring' : 'playing'
                };
            } else {
                return {
                    ...prev,
                    players: newPlayers,
                    currentPlayer: (playerIndex + 1) % 4,
                    currentTrick: newCurrentTrick
                };
            }
            
        });
    };

    //Who wins the trick

    const determineTrickWinner = (trick: PlayedCard[]): number => {
        if (trick.length === 0) return 0;

        let winner = trick[0];

        //compare new card to current winning card
        for (let i = 1; i < trick.length; i++) {
            if(cardBeats(trick[i], winner)) {
                winner = trick[i];
            }
        }
        return winner.playerIndex;
    };

    //Helper Functions for AI

    const getRankValue = (rank: string): number => {
        const rankOrder: { [key: string]: number } ={
            'Two':2,
            'Three':3,
            'Four':4,
            'Five':5,
            'Six': 6,
            'Seven': 7,
            'Eight': 8,
            'Nine': 9,
            'Ten': 10,
            'Jack': 11,
            'Queen': 12,
            'King': 13,
            'Ace': 14,
            'LittleJoker': 15,
            'BigJoker': 16
        };
        return rankOrder[rank] || 0;
    };

    const cardBeats = (card1: Card, card2: Card): boolean => {
        //Jokers Always Win
        if (card1.rank === 'BigJoker') return card2.rank !== 'BigJoker';
        if( card1.rank === 'LittleJoker') return card2.rank !== 'BigJoker' && card2.rank !== 'LittleJoker';
        if (card2.rank === 'BigJoker' || card2.rank === 'LittleJoker') return false;

        // Spades Beat all non-JOker Cards

        if(card1.suit === 'spade' && card2.suit !== 'spade') return true;
        if(card1.suit !== 'spade'&& card2.suit === 'spade') return false;

        //same Suit Comparison - Higher Rank wins
        if (card1.suit === card2.suit) {
            return getRankValue(card1.rank) > getRankValue(card2.rank);
        }
        return false;
    };

    //Get Partner's Card

    const getPartnerIndex = (playerIndex: number): number => {
        return (playerIndex + 2) % 4;
    };



    //Ai bidding

    const aiBid = (playerIndex: number) => {
        const player = gameState.players[playerIndex];
        const spadeCount = player.hand.filter(card => card.suit === 'spade').length
        const highCards = player.hand.filter(card =>
        ['Ace', 'King', 'Queen']. includes(card.rank)
        ).length;
        const bid = Math.min(4, Math.floor(spadeCount / 3) + Math.floor(highCards / 2));
        makeBid(playerIndex, bid);
    };

    //Ai Playing strat
    const aiPlayCard = (playerIndex: number) => {
        const player = gameState.players[playerIndex];
        const availableCards = player.hand;
        const partnerIndex = getPartnerIndex(playerIndex);
        const currentTrick = gameState.currentTrick;

       if (availableCards.length === 0) return;

       //If no cards on the table - computer should play the Highest Card

       if(currentTrick.length === 0) {
        const higestCard = availableCards.reduce((best, card) => {
            const bestValue = getRankValue (best.rank);
            const cardValue = getRankValue(card.rank);
            const bestAdjusted = bestValue + (best.suit === 'spade' ? 20: 0);
            const cardAdjusted = cardValue + (card.suit === 'spade' ? 20: 0);
            return cardAdjusted > bestAdjusted ? card : best;
        });
        playCard (playerIndex, higestCard);
        return;
    }

    //Get Opponent Cards
    const opponentCards = currentTrick.filter(
        playedCard => playedCard.playerIndex !== partnerIndex
    );
    const partnerCard = currentTrick.find(
        playedCard => playedCard.playerIndex === partnerIndex
    );

    //If no opponent cards and Partner has played, play the lowest card to not cut the partner
    if(opponentCards.length === 0){
        const lowestCard = availableCards.reduce((best, card) => {
            const bestValue = getRankValue(best.rank) + (best.suit === 'spade' ? 20:0);
            const cardValue = getRankValue(card.rank) + (card.suit === 'spade' ? 20:0);
            return cardValue < bestValue ? card : best;
        });
        playCard(playerIndex, lowestCard);
        return;
    }

    //Check if Partner's card beat's all Opponent's cards 

    const partnerIsWinning = partnerCard && opponentCards.every(opponentCard =>
        cardBeats(partnerCard, opponentCard)
    );

    let cardToPlay: Card;

    if (partnerIsWinning) {
        //play the lowest card possible
        cardToPlay =  availableCards.reduce((best, card) => {
            const bestValue = getRankValue(best.rank) + (best.suit === 'spade' ? 20: 0);
            const cardValue = getRankValue(card.rank) + (card.suit === 'spade' ? 20: 0);
            return cardValue < bestValue ? card : best;
        });
    } else {
        //play the highest card possible
        const cardsThatBeatAllOpponents = availableCards.filter(card => {
            return opponentCards.every(opponentCard =>
                cardBeats(card, opponentCard)
            );
        });
// IF no card can beat all opponents, Play a low card
        if (cardsThatBeatAllOpponents.length > 0) {
            cardToPlay = availableCards.reduce((best, card) => {
                const bestValue = getRankValue(best.rank) + (best.suit === 'spade' ? 20: 0);
                const cardValue = getRankValue(card.rank) + (card.suit === 'spade' ? 20: 0);
                return cardValue < bestValue ? card : best;
            });
        } else {
            //If no card can beat all opponents, Play a low card
            cardToPlay = availableCards.reduce((best, card) => {
                const bestValue = getRankValue(best.rank) + (best.suit === 'spade' ? 20: 0);
                const cardValue = getRankValue(card.rank) + (card.suit === 'spade' ? 20: 0);
                return cardValue < bestValue ? card : best;
            });
        }
    }

    playCard(playerIndex, cardToPlay);


    };

   
    return {
        gameState,
        initializeGame,
        makeBid,
        playCard,
        aiBid,
        aiPlayCard,
    };

}
