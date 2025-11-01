//Defining All 54 Cards

import React, { useState } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";

// Mapping spade card ranks to their image assets
const spadeCardImages: { [key: string]: any } = {
    'Ace': require("../assets/images/Spadez Assets/aceOfSpades.png"),
    'King': require("../assets/images/Spadez Assets/kingOfSpades.png"),
    'Queen': require("../assets/images/Spadez Assets/queenOfSpades.png"),
    'Jack': require("../assets/images/Spadez Assets/jackOfSpades.png"),
    'Ten': require("../assets/images/Spadez Assets/tenOfSpades.png"),
    'Nine': require("../assets/images/Spadez Assets/nineOfSpades.png"),
    'Eight': require("../assets/images/Spadez Assets/eightOfSpades.png"),
    'Seven': require("../assets/images/Spadez Assets/sevenOfSpades.png"),
    'Six': require("../assets/images/Spadez Assets/sixOfSpades.png"),
    'Five': require("../assets/images/Spadez Assets/fiveOfSpades.png"),
    'Four': require("../assets/images/Spadez Assets/fourOfSpades.png"),
    'Three': require("../assets/images/Spadez Assets/threeOfSpades.png"),
    'Two': require("../assets/images/Spadez Assets/twoOfSpades.png"),
};

const deckData = [

]

const cards =  [
{id:"S-15", suit:"spade", rank:"BigJoker"},{id:"S-14", suit:"spade",rank:"LittleJoker"},
{id:"S-13", suit:"spade", rank:"Ace"},{id:"S-12", suit:"spade", rank:"King"},
{id:"S-11", suit:"spade", rank:"Queen"},{id:"S-10", suit:"spade",rank:"Jack"},
{id:"S-9", suit:"spade", rank:"Ten"},{id:"S-8", suit:"spade",rank:"Nine"},
{id:"S-7", suit:"spade", rank:"Eight"},{id:"S-6", suit:"spade",rank:"Seven"},
{id:"S-5", suit:"spade", rank:"Six"},{id:"S-4", suit:"spade",rank:"Five"},
{id:"S-3", suit:"spade", rank:"Four"},{id:"S-2", suit:"spade",rank:"Three"},
{id:"S-1", suit:"spade", rank:"Two"},{id:"H-13", suit:"heart",rank:"Ace"},
{id:"H-12", suit:"heart", rank:"King"},{id:"H-11", suit:"heart",rank:"Queen"},
{id:"H-10", suit:"heart", rank:"Jack"},{id:"H-9", suit:"heart",rank:"Ten"},
{id:"H-8", suit:"heart", rank:"Nine"},{id:"H-7", suit:"heart",rank:"Eight"},
{id:"H-6", suit:"heart", rank:"Seven"},{id:"H-5", suit:"heart",rank:"Six"},
{id:"H-4", suit:"heart", rank:"Five"},{id:"H-3", suit:"heart",rank:"Four"},
{id:"H-2", suit:"heart", rank:"Three"},{id:"H-1", suit:"heart",rank:"Two"},
{id:"C-13", suit:"club", rank:"Ace"},{id:"C-12", suit:"club",rank:"King"},
{id:"C-11", suit:"club", rank:"Queen"},{id:"C-10", suit:"club",rank:"Jack"},
{id:"C-9", suit:"club", rank:"Ten"},{id:"C-8", suit:"club",rank:"Nine"},
{id:"C-7", suit:"club", rank:"Eight"},{id:"C-6", suit:"club",rank:"Seven"},
{id:"C-5", suit:"club", rank:"Six"},{id:"C-4", suit:"club",rank:"Five"},
{id:"C-3", suit:"club", rank:"Four"},{id:"C-2", suit:"club",rank:"Three"},
{id:"C-1", suit:"club", rank:"Two"},{id:"D-13", suit:"diamond",rank:"Ace"},
{id:"D-12", suit:"diamond", rank:"King"},{id:"D-11", suit:"diamond",rank:"Queen"},
{id:"D-10", suit:"diamond", rank:"Jack"},{id:"D-9", suit:"diamond",rank:"Ten"},
{id:"D-8", suit:"diamond", rank:"Nine"},{id:"D-7", suit:"diamond",rank:"Eight"},
{id:"D-6", suit:"diamond", rank:"Seven"},{id:"D-5", suit:"diamond",rank:"Six"},
{id:"D-4", suit:"diamond", rank:"Five"},{id:"D-3", suit:"diamond",rank:"Four"},
{id:"D-2", suit:"diamond", rank:"Three"},{id:"D-1", suit:"diamond",rank:"Two"},
]

interface CardProps {
    suit: string;
    rank: string;
    id: string;
    onPress?: () => void;
    disabled?: boolean;

}

const Card: React.FC<CardProps> = ({suit, rank, onPress, disabled}) => {
    const cardColor = (suit === 'heart' || suit === 'diamond') ? 'red' : 'black';
    
    // Check if this is a spade card with an available image
    const isSpadeCard = suit === 'spade' && spadeCardImages[rank];
    
    return (
        <TouchableOpacity
            style = {[
                styles.cardContainer,
                {borderColor: cardColor},
                disabled && styles.disabledCard
            ]}
            onPress = {onPress}
            disabled = {disabled}
        >
        
        <View style = {[ styles.cardContainer, {borderColor: cardColor}]}>
            {isSpadeCard ? (
                <Image 
                    source={spadeCardImages[rank]} 
                    style={styles.cardImage}
                    resizeMode="contain"
                />
            ) : (
                <>
                    <Text style = {[styles.cardText, {color: cardColor} ]}>{rank}</Text>
                    <Text style = {[styles.cardText, {color: cardColor} ]}>{suit}</Text>
                </>
            )}
        </View>
        </TouchableOpacity>

    )
};


//This function should handle Rendering each card
export default function RenderPlayerCards ({cards = [], onCardPlay}: {cards?: any[], onCardPlay?: (card: any) => void}) {
// const [playerHand, setPlayerHand] = useState<any[]>([]);


    // function shuffleDeck(cards:any[]): any[]{
    //     const shuffled = [...cards];
    //     for(let i = shuffled.length - 1; i > 0; i--){
    //         const j = Math.floor(Math.random()* (i+1));
    //         [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    //     }
    //     return shuffled;
    // }

    // //Deal Cards
    // React.useEffect(() => {
    //     const shuffled = shuffleDeck(cards);
    //     setPlayerHand(shuffled.slice(0,13)); //player gets 13 cards
    // }, [cards]);

    return(
        <View style = {styles.handContainer}>
            {cards.map((card) => (
                <Card 
                    key ={card.id}
                    suit={card.suit}
                    rank={card.rank}
                    id={card.id}
                    onPress = {() => onCardPlay?.(card)}
                />
            ))}
            </View>
    );
}
   


const styles = StyleSheet.create({
    cardContainer: {
        width: 80,
        height: 120,
        backgroundColor:'#fff',
        borderRadius: 8,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'space-around',
        margin: 5,
        shadowColor: '#000',
        shadowOffset: {width: 0, height:2},
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 3,
    },
    cardText: {
        fontSize: 20,
        fontWeight: 'bold', 
    },
    handContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        padding: 10,
    },
    disabledCard: {
        opacity: 0.5,
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
});

 


