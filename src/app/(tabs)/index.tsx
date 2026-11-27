import { StyleSheet, View, Text, ScrollView, Pressable, Animated } from 'react-native';
import { useState, useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router'; //za izvajanje kode vsakic ob prikazu
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useRouter} from 'expo-router';
export default function Index() {

  const [dogodki, setDogodki] = useState([]); //naredi spremenljivko za stanje, zaenkrat prazen seznam
  const animacije = useRef({}).current;

  const naloziDogodke = async () => {            //funkcija replicirana po https://react-native-async-storage.github.io/2.0/API/
    const podatki = await AsyncStorage.getItem('dogodki'); //dobi podatke z imenom dogodki iz async storage
    if (podatki) {
      const parsed = JSON.parse(podatki);
      setDogodki(parsed); //iz json navadnega texta (string) spremeni v JS seznam
      parsed.forEach((_, index) => {
        if (!animacije[index]) {
          animacije[index] = new Animated.Value(1);
        }
      });
    }
  };

  useFocusEffect( //vsakic ko se screen odpre
    useCallback(() => { //ko se enkrat nalozi se ne ponovno nalaga – resil preobremenjenost ram
    naloziDogodke(); //uporabi zgornjo funkcijo
  }, [])
);

  const izbrisiDogodek = async (index) => { //funkcija za izbris dogodkov | sprejme index (iz seznama)
    if (animacije[index]) {
      Animated.timing(animacije[index], {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(async () => {
        const podatki = await AsyncStorage.getItem('dogodki'); //enako kot zgoraj dobi podatke
        let seznam; //naredi spremenljivko
        if (podatki){ //ce obstajajo
          seznam = JSON.parse(podatki);
        }
        else {
          seznam = []; //prazen
        }

        seznam.splice(index, 1); //izbrise izbran index in enega '1'
        await AsyncStorage.setItem('dogodki', JSON.stringify(seznam)); //JS seznam nazaj v text za json

        setDogodki(seznam); //prikaze
      });
    }
    }

  const router = useRouter();

  return (
  <ScrollView style={styles.containerGlavni}> 

      <Text style={styles.naslov}>
        Naslednji dogodki
      </Text>

      {/*Iz dogodkov z map gre čez vse elemente. v "dogodeK" dobi trenuten podatek, v "index" pa njegovo zap. st.*/}
      {dogodki.map((dogodek, index) => {
        if (!animacije[index]) {
          animacije[index] = new Animated.Value(1);
        }

        return (
        <Animated.View style={[styles.kartica, { opacity: animacije[index] }]} key={index}>

          <View style={styles.vrstica}>
            <Text style={styles.ime}>{dogodek.ime}</Text>
            
            <View style={styles.akcije}>
              {/* DODANO: Edit gumb */}
              <Pressable onPress={() => router.push(`/settings?editIndex=${index}`)}> 
                <Text style={styles.editZnak}>✎</Text>
              </Pressable>

              <Pressable onPress={() => izbrisiDogodek(index)}> 
                <Text style={styles.x}>X</Text>
              </Pressable>
              {/*Gumb*/}
            </View>
          </View>
        <Text>{dogodek.datum}</Text>
        <Text>{dogodek.ura}</Text>
      </Animated.View>
    );
    })}
  </ScrollView>
  );
}

const styles = StyleSheet.create({
  containerGlavni: {
    flex: 1,
    backgroundColor: '#31373e',
    borderStyle: 'solid',
    borderWidth: 5,
    borderColor: '#ffffff',
  },

  naslov: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },

  kartica: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },

  vrstica: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  },

  x: {
  color: 'red',
  fontSize: 22,
  fontWeight: 'bold',
  padding: 5,
},

ime: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  akcije: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  editZnak: {
    color: 'blue',
    fontSize: 20,
    fontWeight: 'bold',
    padding: 5,
  },
  
});