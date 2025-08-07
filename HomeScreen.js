import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Linking, Dimensions, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5 } from '@expo/vector-icons';

// Starbucks-inspired Color Palette
const Colors = {
  starbucksGreen: '#006241',
  starbucksDarkGreen: '#004c3f',
  starbucksLightGreen: '#00754a',
  starbucksGold: '#cba258',
  starbucksCream: '#f7f7f7',
  white: '#ffffff',
  black: '#1e3932',
  gray: '#6f6f6f',
};

// Animated LinearGradient
const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

// Hero Section Component
const HeroSection = () => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 6000, // Half of 12 seconds
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 6000, // Half of 12 seconds
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -Dimensions.get('window').width * 3], // Move 3 times the screen width to simulate 400% background-size and 100% background-position
  });

  // The colors from homepage/styles.css
  const gradientColors = [
    Colors.starbucksGreen,
    Colors.starbucksDarkGreen,
    Colors.starbucksLightGreen,
    Colors.starbucksGold,
  ];

  return (
    <View style={styles.heroContainerWrapper}>
      <AnimatedLinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 1 }} // Bottom-left
        end={{ x: 1, y: 0 }}   // Top-right (for 135deg)
        style={[
          styles.animatedGradient,
          { transform: [{ translateX: translateX }] },
        ]}
      />
      {/* Text content fixed on top of the animating gradient */}
      <View style={styles.heroTextContent}>
        <Text style={styles.heroTitle}>베트남 여행 쇼핑,</Text>
        <Text style={[styles.heroTitle, {color: Colors.starbucksGold}]}>바가지 걱정 ㄴㄴ</Text>
        <Text style={styles.heroSubtitle}>현지 가격부터 구매 팁까지, 베트남 쇼핑의 모든 것을 알려드려요.</Text>
      </View>
    </View>
  );
};

// Action Buttons Component
const ActionButtons = ({ navigation }) => (
  <View style={styles.actionButtonsContainer}>
    <TouchableOpacity style={[styles.actionButton, styles.buyButton]} onPress={() => navigation.navigate('베트남→한국', { screen: '식음료' })}>
        <FontAwesome5 name="plane-arrival" size={24} color={Colors.white} />
        <Text style={styles.actionButtonText}>이건 꼭 사와!</Text>
        <Text style={styles.actionButtonSubText}>베트남에서 한국으로</Text>
    </TouchableOpacity>
    <TouchableOpacity style={[styles.actionButton, styles.sellButton]} onPress={() => navigation.navigate('한국→베트남', { screen: '뷰티' })}>
        <FontAwesome5 name="plane-departure" size={24} color={Colors.white} />
        <Text style={styles.actionButtonText}>이건 꼭 사가!</Text>
        <Text style={styles.actionButtonSubText}>한국에서 베트남으로</Text>
    </TouchableOpacity>
    <TouchableOpacity style={[styles.actionButton, styles.exchangeButton]} onPress={() => navigation.navigate('환율계산기')}>
        <FontAwesome5 name="calculator" size={24} color={Colors.white} />
        <Text style={styles.actionButtonText}>실시간 환율 계산기</Text>
    </TouchableOpacity>
  </View>
);

// Community Banner Component
const CommunityBanner = () => (
    <TouchableOpacity style={styles.communityBanner} onPress={() => Linking.openURL('https://cafe.naver.com/hgasunbi')}>
        <FontAwesome5 name="users" size={24} color={Colors.starbucksGreen} />
        <View style={styles.communityTextContainer}>
            <Text style={styles.communityTitle}>베트남 여행 커뮤니티</Text>
            <Text style={styles.communitySubtitle}>실시간 정보 공유와 꿀팁을 얻어보세요!</Text>
        </View>
        <Text style={styles.communityButton}>네이버 카페 바로가기</Text>
    </TouchableOpacity>
);

// Footer Component
const Footer = () => (
  <View style={styles.footer}>
    <Text style={styles.footerText}>© 2024 현지얼마?. All rights reserved.</Text>
  </View>
);

// Main HomeScreen Component
export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
        <HeroSection />
        <ActionButtons navigation={navigation} />
        <CommunityBanner />
        <Footer />
    </View>
  );
}

// Styles
const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.starbucksCream,
    justifyContent: 'space-between',
  },
  // Hero Section
  heroContainerWrapper: {
    height: height * 0.3, // 화면 높이의 30%
    overflow: 'hidden',
    position: 'relative',
  },
  animatedGradient: {
    width: width * 4,
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  heroTextContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  heroTitle: {
    color: Colors.white,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  heroSubtitle: {
    color: Colors.white,
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.9,
  },

  // Action Buttons
  actionButtonsContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  buyButton: {
    backgroundColor: Colors.starbucksGreen,
  },
  sellButton: {
    backgroundColor: Colors.starbucksGold,
  },
  exchangeButton: {
    backgroundColor: '#cba258',
  },
  actionButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 15,
  },
  actionButtonSubText: {
      color: Colors.white,
      fontSize: 12,
      marginLeft: 'auto',
      opacity: 0.8,
  },

  // Community Banner
  communityBanner: {
    backgroundColor: Colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginHorizontal: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  communityTextContainer: {
      flex: 1,
      marginLeft: 15,
  },
  communityTitle: {
      fontSize: 14,
      fontWeight: 'bold',
      color: Colors.black,
  },
  communitySubtitle: {
      fontSize: 12,
      color: Colors.gray,
      marginTop: 2,
  },
  communityButton: {
      fontSize: 12,
      fontWeight: 'bold',
      color: Colors.starbucksGreen,
  },

  // Footer
  footer: {
    padding: 15,
    alignItems: 'center',
  },
  footerText: {
    color: Colors.gray,
    fontSize: 10,
  },
});
