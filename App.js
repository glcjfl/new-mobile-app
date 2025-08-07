import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  Dimensions,
  StatusBar,
  Platform,
  Linking,
  Share,
  RefreshControl,
  ActivityIndicator,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  SafeAreaView,
  useWindowDimensions,
  Keyboard
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Picker } from '@react-native-picker/picker';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5, MaterialIcons, Ionicons, AntDesign, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Swiper from 'react-native-swiper';
import axios from 'axios';
import HomeScreen from './HomeScreen';

const Colors = {
  starbucksGreen: '#006241',
  starbucksGold: '#cba258',
  starbucksDarkGold: '#b8944a',
  starbucksLightGold: '#e6d4a3',
  white: '#ffffff',
  black: '#1e3932',
  gray: '#6f6f6f',
  lightGray: '#f7f7f7',
};

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// 환율 API 설정
const API_BASE_URL = 'http://172.30.1.67:3000'; // 백엔드 서버 주소

// 더미 데이터 (카테고리별) - 2025년 8월 실시간 환율 기준 (1 KRW = 18.91 VND)
const foodTop10 = [
  { id: '1', name: '베트남 커피', priceKrw: 8000, priceVnd: 151280, desc: '고급 로부스타 원두', tag: 'NEW' },
  { id: '2', name: '쌀국수 면', priceKrw: 5000, priceVnd: 94550, desc: '쫄깃한 쌀국수', tag: '추천' },
  { id: '3', name: '코코넛 젤리', priceKrw: 4500, priceVnd: 85095, desc: '달콤한 디저트', tag: '스페셜매장' },
  { id: '4', name: '건망고', priceKrw: 6000, priceVnd: 113460, desc: '자연 그대로의 맛', tag: '' },
  { id: '5', name: '땅콩과자', priceKrw: 3500, priceVnd: 66185, desc: '고소한 땅콩과자', tag: '' },
  { id: '6', name: '초콜릿', priceKrw: 7000, priceVnd: 132370, desc: '베트남산 카카오', tag: '' },
  { id: '7', name: '견과류 믹스', priceKrw: 9000, priceVnd: 170190, desc: '건강한 간식', tag: '' },
  { id: '8', name: '라이스 크래커', priceKrw: 4000, priceVnd: 75640, desc: '바삭한 쌀과자', tag: '' },
  { id: '9', name: '망고 젤리', priceKrw: 4800, priceVnd: 90768, desc: '상큼한 망고맛', tag: '' },
  { id: '10', name: '코코넛 칩', priceKrw: 5200, priceVnd: 98332, desc: '달콤한 코코넛칩', tag: '' },
];
const fashionTop10 = [
  { id: '1', name: '아오자이', priceKrw: 25000, priceVnd: 472750, desc: '베트남 전통 의상', tag: 'NEW' },
  { id: '2', name: '크록스', priceKrw: 18000, priceVnd: 340380, desc: '편안한 샌들', tag: '' },
  { id: '3', name: '가방', priceKrw: 22000, priceVnd: 416020, desc: '핸드메이드 가방', tag: '' },
  { id: '4', name: '선글라스', priceKrw: 12000, priceVnd: 226920, desc: '트렌디한 선글라스', tag: '' },
  { id: '5', name: '티셔츠', priceKrw: 8000, priceVnd: 151280, desc: '기념 티셔츠', tag: '' },
  { id: '6', name: '모자', priceKrw: 7000, priceVnd: 132370, desc: '베트남 스타일 모자', tag: '' },
  { id: '7', name: '지갑', priceKrw: 10000, priceVnd: 189100, desc: '가죽 지갑', tag: '' },
  { id: '8', name: '양말', priceKrw: 3000, priceVnd: 56730, desc: '귀여운 양말', tag: '' },
  { id: '9', name: '벨트', priceKrw: 6000, priceVnd: 113460, desc: '심플 벨트', tag: '' },
  { id: '10', name: '스카프', priceKrw: 5000, priceVnd: 94550, desc: '컬러풀 스카프', tag: '' },
];
const craftTop10 = [
  { id: '1', name: '라크웨어', priceKrw: 15000, priceVnd: 283650, desc: '전통 공예품', tag: '추천' },
  { id: '2', name: '진주 목걸이', priceKrw: 30000, priceVnd: 567300, desc: '베트남산 진주', tag: '' },
  { id: '3', name: '랜턴', priceKrw: 8000, priceVnd: 151280, desc: '호이안 랜턴', tag: '' },
  { id: '4', name: '도자기', priceKrw: 12000, priceVnd: 226920, desc: '수공예 도자기', tag: '' },
  { id: '5', name: '나무 조각', priceKrw: 10000, priceVnd: 189100, desc: '핸드메이드 조각', tag: '' },
  { id: '6', name: '자개함', priceKrw: 20000, priceVnd: 378200, desc: '고급 자개함', tag: '' },
  { id: '7', name: '바구니', priceKrw: 5000, priceVnd: 94550, desc: '라탄 바구니', tag: '' },
  { id: '8', name: '부채', priceKrw: 3000, priceVnd: 56730, desc: '전통 부채', tag: '' },
  { id: '9', name: '도장', priceKrw: 4000, priceVnd: 75640, desc: '이름 도장', tag: '' },
  { id: '10', name: '팔찌', priceKrw: 6000, priceVnd: 113460, desc: '핸드메이드 팔찌', tag: '' },
];
const medicineTop10 = [
  { id: '1', name: '비판텐', priceKrw: 7000, priceVnd: 132370, desc: '상처 치료 연고', tag: '추천' },
  { id: '2', name: '샤론파스', priceKrw: 5000, priceVnd: 94550, desc: '파스', tag: '' },
  { id: '3', name: '소화제', priceKrw: 4000, priceVnd: 75640, desc: '소화 기능 개선', tag: '' },
  { id: '4', name: '비타민C', priceKrw: 6000, priceVnd: 113460, desc: '면역력 강화', tag: '' },
  { id: '5', name: '타이레놀', priceKrw: 8000, priceVnd: 151280, desc: '진통제', tag: '' },
  { id: '6', name: '파라세타몰', priceKrw: 3500, priceVnd: 66185, desc: '해열제', tag: '' },
  { id: '7', name: '코감기약', priceKrw: 4500, priceVnd: 85095, desc: '감기약', tag: '' },
  { id: '8', name: '멀미약', priceKrw: 2500, priceVnd: 47275, desc: '멀미 방지', tag: '' },
  { id: '9', name: '비염약', priceKrw: 5500, priceVnd: 104005, desc: '비염 완화', tag: '' },
  { id: '10', name: '파스(대형)', priceKrw: 9000, priceVnd: 170190, desc: '대형 파스', tag: '' },
];
const beautyTop10 = [
  { id: '1', name: '마스크팩', priceKrw: 2000, priceVnd: 37820, desc: '피부 진정', tag: 'NEW' },
  { id: '2', name: '미백크림', priceKrw: 12000, priceVnd: 226920, desc: '미백 효과', tag: '' },
  { id: '3', name: '치약', priceKrw: 3000, priceVnd: 56730, desc: '구강 관리', tag: '' },
  { id: '4', name: '향수', priceKrw: 15000, priceVnd: 283650, desc: '베트남 향수', tag: '' },
  { id: '5', name: '샴푸', priceKrw: 5000, priceVnd: 94550, desc: '모발 관리', tag: '' },
  { id: '6', name: '비누', priceKrw: 2500, priceVnd: 47275, desc: '천연 비누', tag: '' },
  { id: '7', name: '핸드크림', priceKrw: 4000, priceVnd: 75640, desc: '손 보습', tag: '' },
  { id: '8', name: '로션', priceKrw: 6000, priceVnd: 113460, desc: '피부 보습', tag: '' },
  { id: '9', name: '클렌징폼', priceKrw: 7000, priceVnd: 132370, desc: '세안제', tag: '' },
  { id: '10', name: '마스크(대형)', priceKrw: 3500, priceVnd: 66185, desc: '대형 마스크', tag: '' },
];
const otherTop10 = [
  { id: '1', name: '박물관 기념품', priceKrw: 10000, priceVnd: 189100, desc: '기념품', tag: '' },
  { id: '2', name: '포토북', priceKrw: 8000, priceVnd: 151280, desc: '여행 포토북', tag: '' },
  { id: '3', name: '티켓', priceKrw: 5000, priceVnd: 94550, desc: '입장권/티켓', tag: '' },
  { id: '4', name: '퍼즐', priceKrw: 6000, priceVnd: 113460, desc: '기념 퍼즐', tag: '' },
  { id: '5', name: '엽서', priceKrw: 2000, priceVnd: 37820, desc: '여행 엽서', tag: '' },
  { id: '6', name: '자석', priceKrw: 3000, priceVnd: 56730, desc: '기념 자석', tag: '' },
  { id: '7', name: '키링', priceKrw: 4000, priceVnd: 75640, desc: '여행 키링', tag: '' },
  { id: '8', name: '스티커', priceKrw: 1500, priceVnd: 28365, desc: '기념 스티커', tag: '' },
  { id: '9', name: '노트', priceKrw: 2500, priceVnd: 47275, desc: '기념 노트', tag: '' },
  { id: '10', name: '머그컵', priceKrw: 5500, priceVnd: 104005, desc: '여행 머그컵', tag: '' },
];

// 실시간 환율 계산기 컴포넌트
function ExchangeRateCalculator({ navigation }) {
  const [amount, setAmount] = useState('');
  const [fromCurrency, setFromCurrency] = useState('KRW');
  const [toCurrency, setToCurrency] = useState('VND');
  const [exchangeRate, setExchangeRate] = useState(18.91);
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [displayRate, setDisplayRate] = useState(18.91); // 표시용 KRW/VND 환율
  const [usdVndRate, setUsdVndRate] = useState(24526.49); // USD/VND 환율
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  useEffect(() => {
    fetchCurrentRates();
  }, [fromCurrency, toCurrency]);

  // 현재 저장된 환율 정보만 조회 (API 호출 없음)
  const fetchCurrentRates = async () => {
    setLoading(true);
    try {
      // 백엔드에서 현재 저장된 환율 정보 조회
      const response = await axios.get(`${API_BASE_URL}/api/v1/exchange-rates`, {
        params: {
          from_currency: fromCurrency,
          to_currency: toCurrency
        },
        timeout: 5000
      });
      
      if (response.data.success && response.data.data.rates.length > 0) {
        setExchangeRate(response.data.data.rates[0].rate);
      }

      // KRW/VND 환율 조회 (실시간 환율 정보 표시용)
      const krwVndResponse = await axios.get(`${API_BASE_URL}/api/v1/exchange-rates`, {
        params: {
          from_currency: 'KRW',
          to_currency: 'VND'
        },
        timeout: 5000
      });
      
      if (krwVndResponse.data.success && krwVndResponse.data.data.rates.length > 0) {
        setDisplayRate(krwVndResponse.data.data.rates[0].rate);
      }

      // USD/VND 환율 조회
      const usdVndResponse = await axios.get(`${API_BASE_URL}/api/v1/exchange-rates`, {
        params: {
          from_currency: 'USD',
          to_currency: 'VND'
        },
        timeout: 5000
      });
      
      if (usdVndResponse.data.success && usdVndResponse.data.data.rates.length > 0) {
        setUsdVndRate(usdVndResponse.data.data.rates[0].rate);
      }

      // 환율 상태 정보 조회
      const statusResponse = await axios.get(`${API_BASE_URL}/api/v1/exchange-rates/status`);
      if (statusResponse.data.success) {
        console.log('🔄 환율 업데이트 상태:', statusResponse.data.data);
      }
    } catch (error) {
      console.error('환율 조회 실패:', error.message);
      // 에러 발생 시 기존 값 유지
    } finally {
      setLoading(false);
    }
  };

  // 환율 계산 함수
  const calculateExchange = (amount, rate) => {
    const numAmount = parseFloat(amount.replace(/,/g, ''));
    if (isNaN(numAmount) || numAmount <= 0) return 0;
    
    const result = numAmount * rate;
    
    // USD는 소수점 2자리, 나머지는 정수로 반올림
    if (toCurrency === 'USD') {
      return Math.round(result * 100) / 100;
    } else {
      return Math.round(result);
    }
  };

  // 계산 실행
  const handleCalculate = () => {
    if (!amount || amount.trim() === '') {
      setConvertedAmount(0);
      return;
    }
    
    const result = calculateExchange(amount, exchangeRate);
    setConvertedAmount(result);
  };

  // 천단위 구분기호 추가 함수
  const formatNumberWithCommas = (text) => {
    // 숫자와 쉼표만 허용
    const numericText = text.replace(/[^0-9,]/g, '');
    // 쉼표 제거 후 숫자만 추출
    const number = numericText.replace(/,/g, '');
    
    if (number === '') return '';
    
    // 천단위 구분기호 추가
    return number.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // 금액 입력 처리
  const handleAmountChange = (text) => {
    const formattedText = formatNumberWithCommas(text);
    setAmount(formattedText);
  };

  // 통화 변경 시 자동 계산
  useEffect(() => {
    handleCalculate();
  }, [exchangeRate, amount]);

  // 통화 선택 함수
  const handleFromCurrencySelect = (currency) => {
    setFromCurrency(currency);
    setShowFromPicker(false);
  };

  const handleToCurrencySelect = (currency) => {
    setToCurrency(currency);
    setShowToPicker(false);
  };

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <LinearGradient
        colors={["#e3f1ea", "#f0f4e8", "#f7f7f7"]}
        style={styles.headerGradient}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome5 name="arrow-left" size={16} color={Colors.starbucksGreen} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: '#003300', textShadowColor: 'rgba(0,0,0,0.1)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 }]}>실시간 환율 계산기</Text>
          <Text style={styles.headerSubtitle}>5분마다 자동 업데이트</Text>
        </View>
      </LinearGradient>

      {/* 실시간 환율 정보 카드 */}
      <View style={styles.rateInfoCard}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="chart-line" size={14} color={Colors.starbucksGold} />
          <Text style={styles.cardTitle}>실시간 환율 정보</Text>
        </View>
        <View style={styles.rateContainer}>
          <View style={styles.rateItem}>
            <Text style={styles.rateLabel}>KRW → VND</Text>
            <Text style={styles.rateValue}>1 KRW = {displayRate.toFixed(4)} VND</Text>
          </View>
          <View style={styles.rateDivider} />
          <View style={styles.rateItem}>
            <Text style={styles.rateLabel}>USD → VND</Text>
            <Text style={styles.rateValue}>1 USD = {usdVndRate.toFixed(2)} VND</Text>
          </View>
        </View>
      </View>

      {/* 환율 계산기 카드 */}
      <View style={styles.calculatorCard}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="calculator" size={14} color={Colors.starbucksGold} />
          <Text style={styles.cardTitle}>환율 계산기</Text>
        </View>
        
        {/* 금액 입력 */}
        <View style={styles.inputSection}>
          <Text style={styles.sectionLabel}>금액 입력</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={handleAmountChange}
              placeholder="변환할 금액을 입력하세요"
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
          </View>
        </View>

        {/* 통화 선택 */}
        <View style={styles.currencySection}>
          <Text style={styles.sectionLabel}>통화 선택</Text>
          <View style={styles.currencyRow}>
            <View style={styles.currencySelect}>
              <Text style={styles.currencyLabel}>From</Text>
              <TouchableOpacity 
                style={styles.pickerWrapper}
                onPress={() => setShowFromPicker(true)}
              >
                <Text style={styles.pickerText}>
                  {fromCurrency === 'KRW' ? 'KRW (원)' : 
                   fromCurrency === 'USD' ? 'USD (달러)' : 
                   fromCurrency === 'VND' ? 'VND (동)' : 'KRW (원)'}
                </Text>
                <FontAwesome5 name="chevron-down" size={12} color="#666" style={styles.pickerIcon} />
              </TouchableOpacity>
            </View>

            <View style={styles.swapIcon}>
              <TouchableOpacity 
                style={styles.swapButton}
                onPress={() => {
                  const temp = fromCurrency;
                  setFromCurrency(toCurrency);
                  setToCurrency(temp);
                }}
              >
                <FontAwesome5 name="exchange-alt" size={12} color="#999" />
              </TouchableOpacity>
            </View>

            <View style={styles.currencySelect}>
              <Text style={styles.currencyLabel}>To</Text>
              <TouchableOpacity 
                style={styles.pickerWrapper}
                onPress={() => setShowToPicker(true)}
              >
                <Text style={styles.pickerText}>
                  {toCurrency === 'KRW' ? 'KRW (원)' : 
                   toCurrency === 'USD' ? 'USD (달러)' : 
                   toCurrency === 'VND' ? 'VND (동)' : 'VND (동)'}
                </Text>
                <FontAwesome5 name="chevron-down" size={12} color="#666" style={styles.pickerIcon} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* 현재 환율 정보 */}
        <View style={styles.exchangeRateSection}>
          <Text style={styles.exchangeRateText}>
            1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
          </Text>
        </View>

        {/* 계산 결과 */}
        <View style={styles.resultSection}>
          <Text style={styles.resultLabel}>변환 결과</Text>
          <View style={styles.resultCard}>
            <Text style={styles.resultAmount}>
              {amount ? amount : '0'} {fromCurrency}
            </Text>
            <FontAwesome5 name="equals" size={12} color="#999" style={styles.equalsIcon} />
            <Text style={styles.resultConverted}>
              {convertedAmount.toLocaleString()} {toCurrency}
            </Text>
          </View>
        </View>
      </View>

      {/* 통화 선택 모달 */}
      <Modal
        visible={showFromPicker || showToPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setShowFromPicker(false);
          setShowToPicker(false);
        }}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setShowFromPicker(false);
            setShowToPicker(false);
          }}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {showFromPicker ? 'From 통화 선택' : 'To 통화 선택'}
            </Text>
            <TouchableOpacity 
              style={styles.modalOption}
              onPress={() => showFromPicker ? handleFromCurrencySelect('KRW') : handleToCurrencySelect('KRW')}
            >
              <Text style={styles.modalOptionText}>KRW (원)</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.modalOption}
              onPress={() => showFromPicker ? handleFromCurrencySelect('USD') : handleToCurrencySelect('USD')}
            >
              <Text style={styles.modalOptionText}>USD (달러)</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.modalOption}
              onPress={() => showFromPicker ? handleFromCurrencySelect('VND') : handleToCurrencySelect('VND')}
            >
              <Text style={styles.modalOptionText}>VND (동)</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// 상품 상세 페이지 (스타벅스 앱 스타일)
function ProductDetailScreen({ route, navigation }) {
  const { product, direction } = route.params || {};
  const insets = useSafeAreaInsets();
  const [showRegister, setShowRegister] = useState(false);
  const [form, setForm] = useState({
    desc: '',
    category: '',
    priceKrw: '',
    priceVnd: '',
    purchaseDate: '',
    purchaseLocation: '',
    password: '',
    image: null,
  });
  // 카테고리 내 최저가 TOP3 추출 (동일 카테고리, 가격 오름차순)
  const allData = [
    ...foodTop10,
    ...fashionTop10,
    ...craftTop10,
    ...medicineTop10,
    ...beautyTop10,
    ...otherTop10,
  ];
  const top3 = allData
    .filter(item => item.category === product.category && item.priceKrw && !isNaN(item.priceKrw))
    .sort((a, b) => a.priceKrw - b.priceKrw)
    .slice(0, 3);
  const handleTop3Press = (item) => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['수정', '삭제', '취소'],
          destructiveButtonIndex: 1,
          cancelButtonIndex: 2,
        },
        (buttonIndex) => {
          if (buttonIndex === 0) alert('수정 기능은 추후 구현됩니다.');
          else if (buttonIndex === 1) alert('삭제 기능은 추후 구현됩니다.');
        }
      );
      } else {
      // Android, Web: confirm/alert
      const action = window.confirm ? (window.confirm('수정: 확인, 삭제: 취소') ? 'edit' : 'delete') : null;
      if (action === 'edit') alert('수정 기능은 추후 구현됩니다.');
      else if (action === 'delete') alert('삭제 기능은 추후 구현됩니다.');
      else {
        // 모바일 confirm 미지원 시 간단 선택
        alert('수정/삭제 기능은 추후 구현됩니다.');
      }
    }
  };
  // 현재 스택에서 베트남→한국 상품상세인지 판별 (route.name, navigation.getState 등 활용)
  const isVnKr = direction === 'vnkr';
  if (!product) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>상품 정보를 불러올 수 없습니다.</Text>
      </View>
    );
  }
    return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f7f7f7' }} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
      <LinearGradient
        colors={["#e3f1ea", "#f7f7f7"]}
        style={{ paddingTop: insets.top + 20, paddingBottom: 32, alignItems: 'center', borderBottomLeftRadius: 32, borderBottomRightRadius: 32, position: 'relative' }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ position: 'absolute', left: 24, top: insets.top + 24, zIndex: 10, backgroundColor: '#fff', borderRadius: 20, padding: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 2 }}>
          <FontAwesome5 name="arrow-left" size={22} color="#006241" />
        </TouchableOpacity>
      </LinearGradient>
      <View style={{ backgroundColor: '#fff', borderRadius: 18, marginHorizontal: 18, marginTop: -40, padding: 22, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#006241', marginBottom: 8 }}>{product.name}</Text>
      <TouchableOpacity
          style={{ backgroundColor: '#006241', borderRadius: 10, paddingVertical: 14, paddingHorizontal: 36, marginBottom: 8, marginTop: 2 }}
          onPress={() => alert((isVnKr ? '한국에서 구매하기' : '최저가 구매하러 가기') + ' 기능은 추후 구현됩니다.')}
        >
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 17 }}>{isVnKr ? '한국에서 구매하기' : '최저가 구매하러 가기'}</Text>
        </TouchableOpacity>
      </View>
      {/* 안내문구 및 추가등록 버튼 */}
      <View style={{ marginHorizontal: 18, marginTop: 24, marginBottom: 8, alignItems: 'center' }}>
        <Text style={{ color: '#888', fontSize: 15, marginBottom: 10, textAlign: 'center' }}>
          더 저렴한 구매정보가 있으시면 상품정보를 추가등록해주세요
        </Text>
        <TouchableOpacity style={{ backgroundColor: '#cba258', borderRadius: 10, paddingVertical: 12, paddingHorizontal: 32, marginBottom: 4 }} onPress={() => navigation.navigate('상품정보등록')}>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>상품정보 추가등록</Text>
        </TouchableOpacity>
      </View>
      {/* 최저가 TOP3 */}
      {top3.length > 0 && (
        <View style={{ backgroundColor: '#fff', borderRadius: 18, marginHorizontal: 18, marginTop: 24, padding: 18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#006241', marginBottom: 12 }}>최저가 TOP3</Text>
          {top3.map((item, idx) => (
            <TouchableOpacity key={item.id} activeOpacity={0.85} onPress={() => handleTop3Press(item)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: idx < 2 ? 14 : 0, backgroundColor: '#f7f7f7', borderRadius: 12, padding: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 }}>
              <Image source={require('./assets/no-images.jpg')} style={{ width: 48, height: 48, borderRadius: 8, marginRight: 12, backgroundColor: '#eee' }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: 'bold', color: '#006241', fontSize: 15, marginBottom: 2 }}>{item.name}</Text>
                <Text style={{ color: '#888', fontSize: 13, marginBottom: 2 }}>용량/규격: {item.desc || '-'}</Text>
                <Text style={{ color: '#888', fontSize: 13, marginBottom: 2 }}>구매일자: {item.purchaseDate || '-'}</Text>
                <Text style={{ color: '#888', fontSize: 13, marginBottom: 2 }}>구매장소: {item.purchaseLocation || '-'}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: '#cba258', fontWeight: 'bold', fontSize: 15 }}>{item.priceKrw?.toLocaleString?.() || item.price?.toLocaleString?.() || 'N/A'}원</Text>
                <Text style={{ color: '#888', fontSize: 13 }}>{item.priceVnd?.toLocaleString?.() || item.price_vnd?.toLocaleString?.() || 'N/A'}₫</Text>
                <View style={{ backgroundColor: '#cba258', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4, alignSelf: 'flex-end' }}>
                  <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 12 }}>#{idx + 1}</Text>
                </View>
              </View>
            </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {/* 상품 등록 모달 재사용 */}
      {showRegister && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView style={{ width: '100%' }} contentContainerStyle={{ alignItems: 'center', paddingBottom: 12 }}>
              <Text style={styles.modalTitle}>상품 등록</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="상품명*"
                value={product.name}
                editable={false}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="상품 용량/규격"
                value={form.desc}
                onChangeText={v => setForm({ ...form, desc: v })}
              />
              <View style={styles.modalPickerWrap}>
                <Picker
                  selectedValue={form.category}
                  onValueChange={v => setForm({ ...form, category: v })}
                  style={styles.modalPicker}
                  itemStyle={{ fontSize: 17 }}
                >
                  <Picker.Item label="카테고리*" value="" />
                  <Picker.Item label="식음료 & 간식류" value="food" />
                  <Picker.Item label="패션&잡화" value="fashion" />
                  <Picker.Item label="전통 공예품 & 액세서리" value="craft" />
                  <Picker.Item label="의약품" value="medicine" />
                  <Picker.Item label="뷰티 & 생활용품" value="beauty" />
                  <Picker.Item label="기타 기념품" value="other" />
                </Picker>
        </View>
              <TextInput
                style={styles.modalInput}
                placeholder="가격 (KRW)*"
                value={form.priceKrw}
                onChangeText={v => setForm({ ...form, priceKrw: v })}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="가격 (VND)*"
                value={form.priceVnd}
                onChangeText={v => setForm({ ...form, priceVnd: v })}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="구매일자 (YYYY-MM-DD)*"
                value={form.purchaseDate}
                onChangeText={v => setForm({ ...form, purchaseDate: v })}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="구매장소*"
                value={form.purchaseLocation}
                onChangeText={v => setForm({ ...form, purchaseLocation: v })}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="비밀번호* (삭제/수정용)"
                value={form.password}
                onChangeText={v => setForm({ ...form, password: v })}
                secureTextEntry
              />
              <TouchableOpacity style={styles.imagePickerBtn} onPress={onPickImage}>
                <FontAwesome5 name="image" size={18} color="#006241" />
                <Text style={styles.imagePickerBtnText}>이미지 등록</Text>
      </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={onSubmit}>
                <Text style={styles.modalSubmitBtnText}>등록</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowRegister(false)}>
                <Text style={styles.modalCancelBtnText}>취소</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

// 카테고리별 리스트 컴포넌트 (UI/UX만)
function CategoryListScreen({ data = [], direction, navigation: propNavigation }) {
  const insets = useSafeAreaInsets();
  const navigation = propNavigation || useNavigation();
  const [search, setSearch] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '', desc: '', priceKrw: '', priceVnd: '', category: '', purchaseDate: '', purchaseLocation: '', password: '', image: null,
  });

  // 현재 활성 탭 이름을 가져오는 함수
  const getCurrentCategory = () => {
    try {
      const state = navigation.getState();
      const currentRoute = state?.routes?.find(route => route.name === '베트남→한국');
      if (currentRoute?.state?.routes) {
        const activeTab = currentRoute.state.routes[currentRoute.state.index || 0];
        return activeTab?.name || '';
      }
    } catch (error) {
      console.log('카테고리 정보 가져오기 실패:', error);
    }
    return '';
  };

  // 카테고리별 상품 데이터 가져오기
  const fetchProducts = async () => {
    if (direction !== 'vnkr') {
      setProducts(data);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const category = getCurrentCategory();
      const categoryMap = {
        '식음료': 'food',
        '패션': 'fashion',
        '공예': 'craft',
        '의약품': 'medicine',
        '뷰티': 'beauty',
        '기타': 'other'
      };
      
      const categorySlug = categoryMap[category] || 'food';
      const response = await axios.get(`${API_BASE_URL}/api/v1/products/vn-kr/category/${categorySlug}`);
      
      if (response.data.success) {
        setProducts(response.data.data.products);
      } else {
        setProducts(data); // API 실패 시 더미 데이터 사용
      }
    } catch (error) {
      console.error('상품 데이터 가져오기 실패:', error);
      setProducts(data); // 에러 시 더미 데이터 사용
    } finally {
      setLoading(false);
    }
  };

  // 컴포넌트 마운트 시 상품 데이터 가져오기
  useEffect(() => {
    fetchProducts();
  }, [direction]);

  const filteredList = products.filter(item =>
    item.name_kr?.toLowerCase().includes(search.toLowerCase()) || 
    item.name_vn?.toLowerCase().includes(search.toLowerCase()) ||
    item.description_kr?.toLowerCase().includes(search.toLowerCase()) ||
    item.description_vn?.toLowerCase().includes(search.toLowerCase())
  );

  const onSubmit = () => {
    if (!form.name || !form.priceKrw || !form.priceVnd || !form.category || !form.purchaseDate || !form.purchaseLocation || !form.password) {
      alert('필수 항목을 입력해 주세요.');
      return;
    }
    setShowRegister(false);
    setForm({ name: '', desc: '', priceKrw: '', priceVnd: '', category: '', purchaseDate: '', purchaseLocation: '', password: '', image: null });
    alert('상품이 등록되었습니다! (실제 저장은 추후 구현)');
  };
  const onPickImage = () => {
    alert('이미지 등록 기능은 추후 구현됩니다.');
  };

  // 베트남→한국 전용 카테고리별 설명
  const getCategoryInfo = () => {
    // 현재 활성 탭 이름을 가져오는 더 안정적인 방법
    let routeName = '';
    try {
      const state = navigation.getState();
      const currentRoute = state?.routes?.find(route => route.name === '베트남→한국');
      if (currentRoute?.state?.routes) {
        const activeTab = currentRoute.state.routes[currentRoute.state.index || 0];
        routeName = activeTab?.name || '';
      }
    } catch (error) {
      console.log('카테고리 정보 가져오기 실패:', error);
    }

    // 데이터의 첫 번째 아이템으로 카테고리 추정
    if (!routeName && data.length > 0) {
      const firstItem = data[0];
      if (firstItem.name.includes('커피') || firstItem.name.includes('쌀국수')) routeName = '식음료';
      else if (firstItem.name.includes('아오자이') || firstItem.name.includes('가방')) routeName = '패션';
      else if (firstItem.name.includes('라크웨어') || firstItem.name.includes('진주')) routeName = '공예';
      else if (firstItem.name.includes('비판텐') || firstItem.name.includes('파스')) routeName = '의약품';
      else if (firstItem.name.includes('마스크팩') || firstItem.name.includes('크림')) routeName = '뷰티';
      else routeName = '기타';
    }

    switch (routeName) {
      case '식음료':
        return {
          title: '베트남 식음료 & 간식류',
          desc: '베트남의 맛있는 음식과 특별한 간식들을 만나보세요. 커피, 쌀국수, 건과일 등 베트남만의 독특한 맛을 경험해보세요.',
          image: 'https://placehold.co/400x250/8B4513/FFFFFF?text=베트남+식음료',
          tags: ['전체', '커피', '쌀국수', '건과일', '과자', '음료']
        };
      case '패션':
        return {
          title: '베트남 패션 & 잡화',
          desc: '베트남의 트렌디한 패션 아이템과 실용적인 잡화들을 만나보세요. 아오자이, 가방, 신발 등 베트남만의 스타일을 경험해보세요.',
          image: 'https://placehold.co/400x250/4169E1/FFFFFF?text=베트남+패션',
          tags: ['전체', '아오자이', '가방', '신발', '액세서리', '의류']
        };
      case '공예':
        return {
          title: '베트남 전통 공예품',
          desc: '베트남 장인의 손길이 닿은 아름다운 전통 공예품을 만나보세요. 라크웨어, 진주, 도자기 등 베트남의 멋과 문화를 담은 특별한 상품들을 준비했어요.',
          image: 'https://placehold.co/400x250/D9A97E/FFFFFF?text=베트남+공예',
          tags: ['전체', '라크웨어', '진주', '도자기', '수공예품', '기념품']
        };
      case '의약품':
        return {
          title: '베트남 의약품 & 건강용품',
          desc: '베트남에서 인기 있는 의약품과 건강용품들을 만나보세요. 현지에서 검증된 효과적인 제품들을 준비했어요.',
          image: 'https://placehold.co/400x250/32CD32/FFFFFF?text=베트남+의약품',
          tags: ['전체', '연고', '파스', '소화제', '비타민', '진통제']
        };
      case '뷰티':
        return {
          title: '베트남 뷰티 & 생활용품',
          desc: '베트남의 뷰티 제품과 실용적인 생활용품들을 만나보세요. 현지에서 사랑받는 제품들을 준비했어요.',
          image: 'https://placehold.co/400x250/FF69B4/FFFFFF?text=베트남+뷰티',
          tags: ['전체', '마스크팩', '크림', '화장품', '생활용품', '향수']
        };
      case '기타':
        return {
          title: '베트남 기타 기념품',
          desc: '베트남 여행의 추억을 간직할 수 있는 다양한 기념품들을 만나보세요. 특별한 기억을 담은 상품들을 준비했어요.',
          image: 'https://placehold.co/400x250/FFD700/FFFFFF?text=베트남+기념품',
          tags: ['전체', '기념품', '포토북', '티켓', '퍼즐', '엽서']
        };
      default:
        return {
          title: '베트남 상품',
          desc: '베트남의 다양한 상품들을 만나보세요.',
          image: 'https://placehold.co/400x250/808080/FFFFFF?text=베트남+상품',
          tags: ['전체']
        };
    }
  };

  const categoryInfo = getCategoryInfo();

  return (
    <View style={{ flex: 1, backgroundColor: '#f7f7f7' }}>
      {/* 베트남→한국 전용 UI */}
      {direction === 'vnkr' && (
        <>
          {/* 카테고리 설명 */}
          <View style={{ padding: 16, backgroundColor: 'white', marginTop: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1f2937', flex: 1 }}>{categoryInfo.title}</Text>
              <TouchableOpacity style={{ padding: 8 }}>
                <FontAwesome5 name="share-alt" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <Text style={{ color: '#6b7280', marginTop: 8, lineHeight: 20 }}>{categoryInfo.desc}</Text>
          </View>

          {/* 검색 바 */}
          <View style={{ padding: 16, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#f9fafb',
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderWidth: 1,
              borderColor: '#e5e7eb'
            }}>
              <FontAwesome5 name="search" size={16} color="#9ca3af" style={{ marginRight: 12 }} />
              <TextInput
                style={{
                  flex: 1,
                  fontSize: 16,
                  color: '#1f2937',
                  padding: 0
                }}
                placeholder="상품명, 설명으로 검색..."
                placeholderTextColor="#9ca3af"
                value={search}
                onChangeText={setSearch}
                returnKeyType="search"
                blurOnSubmit={false}
              />
              {search.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearch('')}
                  style={{ marginLeft: 8 }}
                >
                  <FontAwesome5 name="times-circle" size={16} color="#9ca3af" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* 검색 결과 정보 */}
          <View style={{ paddingHorizontal: 16, paddingVertical: 12, backgroundColor: 'white', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 14, color: '#6b7280' }}>
              {search.length > 0 ? `${filteredList.length}개 검색 결과` : `${data.length}개 상품`}
            </Text>
            {search.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearch('')}
                style={{ flexDirection: 'row', alignItems: 'center' }}
              >
                <FontAwesome5 name="times" size={12} color="#6b7280" style={{ marginRight: 4 }} />
                <Text style={{ fontSize: 14, color: '#6b7280' }}>검색 초기화</Text>
              </TouchableOpacity>
            )}
          </View>
        </>
      )}

      {/* 한국→베트남 전용 UI */}
      {direction === 'krvn' && (
        <>
          <View style={{ height: 170, marginBottom: 10 }}>
            <Swiper
              autoplay
              autoplayTimeout={3.5}
              showsPagination
              dotColor="#eee"
              activeDotColor="#cba258"
              paginationStyle={{ bottom: 10 }}
              loop
            >
              <View style={{ flex: 1, borderRadius: 18, overflow: 'hidden', marginHorizontal: 18, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 4 }}>
                <Image source={require('./assets/no-images.jpg')} style={{ width: '100%', height: '100%', position: 'absolute', resizeMode: 'cover', opacity: 0.7 }} />
                <Text style={{ color: '#006241', fontWeight: 'bold', fontSize: 20, textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8 }}>베트남 여행, 이것만 챙기면 준비 끝!</Text>
              </View>
              <View style={{ flex: 1, borderRadius: 18, overflow: 'hidden', marginHorizontal: 18, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 4 }}>
                <Image source={require('./assets/no-images.jpg')} style={{ width: '100%', height: '100%', position: 'absolute', resizeMode: 'cover', opacity: 0.7 }} />
                <Text style={{ color: '#cba258', fontWeight: 'bold', fontSize: 20, textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8 }}>베트남 연인을 사로잡는 센스있는 K-선물 추천</Text>
              </View>
            </Swiper>
          </View>
          {/* 가로 스크롤 카드 3개 */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }} contentContainerStyle={{ paddingHorizontal: 12 }}>
            {/* 여행 필수품 카드 */}
            <TouchableOpacity
              onPress={() => navigation.navigate('상품목록', { themeName: '여행 필수품' })}
              style={{ width: 160, height: 120, backgroundColor: '#fff', borderRadius: 16, marginRight: 14, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 }}
              activeOpacity={0.85}
            >
              <FontAwesome5 name="suitcase-rolling" size={32} color="#006241" style={{ marginBottom: 10 }} />
              <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#006241', marginBottom: 4 }}>여행 필수품</Text>
              <Text style={{ fontSize: 13, color: '#888', textAlign: 'center' }}>덥고 습한 날씨 대비</Text>
            </TouchableOpacity>
            {/* 연인 선물 카드 */}
            <TouchableOpacity
              style={{ width: 160, height: 120, backgroundColor: '#fff', borderRadius: 16, marginRight: 14, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 }}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('상품목록', { themeName: '센스있는 K-선물' })}
            >
              <FontAwesome5 name="heart" size={32} color="#cba258" style={{ marginBottom: 10 }} />
              <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#cba258', marginBottom: 4 }}>연인 선물</Text>
              <Text style={{ fontSize: 13, color: '#888', textAlign: 'center' }}>특별한 추억을 위한 추천</Text>
            </TouchableOpacity>
            {/* 지인/가족 선물 카드 */}
            <TouchableOpacity
              style={{ width: 160, height: 120, backgroundColor: '#fff', borderRadius: 16, marginRight: 0, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 }}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('상품목록', { themeName: '센스있는 K-선물' })}
            >
              <FontAwesome5 name="users" size={32} color="#006241" style={{ marginBottom: 10 }} />
              <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#006241', marginBottom: 4 }}>지인/가족 선물</Text>
              <Text style={{ fontSize: 13, color: '#888', textAlign: 'center' }}>감사의 마음을 전하세요</Text>
            </TouchableOpacity>
          </ScrollView>
        </>
      )}

      {/* FlatList(상품 리스트)는 항상 보이게 */}
      <View style={{ flex: 1, padding: direction === 'vnkr' ? 0 : 16 }}>
        {direction === 'vnkr' ? (
          // 베트남→한국 전용 2열 그리드 레이아웃
          loading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" color={Colors.starbucksGreen} />
              <Text style={{ marginTop: 16, color: '#666' }}>상품을 불러오는 중...</Text>
            </View>
          ) : (
            <FlatList
            data={filteredList}
            keyExtractor={(item, index) => `${item.id}_${index}`}
            numColumns={2}
            renderItem={({ item, index }) => (
              <TouchableOpacity 
                onPress={() => showRegister ? null : navigation.navigate('상품상세', { product: item, direction })}
                activeOpacity={0.85}
                style={{ flex: 1, margin: 4 }}
              >
                <View style={styles.vnkrCard}>
                  <Image source={require('./assets/no-images.jpg')} style={styles.vnkrImage} />
                  <View style={styles.vnkrInfo}>
                    <Text style={styles.vnkrName} numberOfLines={2}>{item.name_kr || item.name}</Text>
                    <Text style={styles.vnkrPrice}>{item.price_krw?.toLocaleString?.() || item.priceKrw?.toLocaleString?.() || 'N/A'}원</Text>
                    <Text style={styles.vnkrPriceVnd}>({item.price_vnd?.toLocaleString?.() || item.priceVnd?.toLocaleString?.() || 'N/A'}₫)</Text>
                    {item.status === 'pending' && <Text style={[styles.vnkrTag, { backgroundColor: '#ff9500' }]}>승인대기</Text>}
                    {item.tag ? <Text style={styles.vnkrTag}>{item.tag}</Text> : null}
                  </View>
                </View>
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: insets.bottom + 8 }}
            ListEmptyComponent={
              <View style={{ alignItems: 'center', marginTop: 32, paddingHorizontal: 16 }}>
                {search.length > 0 ? (
                  <>
                    <FontAwesome5 name="search" size={48} color="#ddd" style={{ marginBottom: 16 }} />
                    <Text style={{ color: '#666', fontSize: 16, marginBottom: 8, textAlign: 'center' }}>
                      "{search}"에 대한 검색 결과가 없습니다
                    </Text>
                    <Text style={{ color: '#999', fontSize: 14, marginBottom: 20, textAlign: 'center' }}>
                      다른 키워드로 검색하거나 상품을 직접 등록해보세요
                    </Text>
                    <TouchableOpacity 
                      style={[styles.registerBtn, { backgroundColor: '#006241' }]} 
                      onPress={() => navigation.navigate('상품정보등록')}
                    >
                      <Text style={[styles.registerBtnText, { color: 'white' }]}>상품 직접 등록</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <FontAwesome5 name="box-open" size={48} color="#ddd" style={{ marginBottom: 16 }} />
                    <Text style={{ color: '#666', fontSize: 16, marginBottom: 8, textAlign: 'center' }}>
                      등록된 상품이 없습니다
                    </Text>
                    <Text style={{ color: '#999', fontSize: 14, marginBottom: 20, textAlign: 'center' }}>
                      첫 번째 상품을 등록해보세요
                    </Text>
                    <TouchableOpacity 
                      style={[styles.registerBtn, { backgroundColor: '#006241' }]} 
                      onPress={() => navigation.navigate('상품정보등록')}
                    >
                      <Text style={[styles.registerBtnText, { color: 'white' }]}>상품 등록하기</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            }
          />
          )
        ) : (
          // 기존 한국→베트남 리스트 레이아웃
          <>
            <View style={styles.searchWrap}>
              <TextInput
                style={styles.searchInput}
                placeholder="상품명 또는 설명으로 검색..."
                value={search}
                onChangeText={setSearch}
                placeholderTextColor="#aaa"
              />
            </View>
            <FlatList
              data={filteredList}
              keyExtractor={(item, index) => `${item.id}_${index}`}
              renderItem={({ item, index }) => (
                <TouchableOpacity onPress={() => showRegister ? null : navigation.navigate('상품상세', { product: item, direction })} activeOpacity={0.85}>
                  <View style={styles.card}>
                    <View style={styles.rankCircle}>
                      <Text style={index < 3 ? styles.rankTextGold : styles.rankText}>{index + 1}</Text>
                    </View>
                    <Image source={require('./assets/no-images.jpg')} style={styles.image} />
                    <View style={styles.info}>
                      <Text style={styles.name}>{item.name}</Text>
                      <Text style={styles.desc}>{item.desc}</Text>
                      <Text style={styles.price}>{item.priceKrw?.toLocaleString?.() || item.price?.toLocaleString?.() || 'N/A'}원 ({item.priceVnd?.toLocaleString?.() || item.price_vnd?.toLocaleString?.() || 'N/A'}₫)</Text>
                      {item.tag ? <Text style={styles.tag}>{item.tag}</Text> : null}
                    </View>
                  </View>
                </TouchableOpacity>
              )}
              contentContainerStyle={{ paddingBottom: insets.bottom + 8 }}
              ListEmptyComponent={
                <View style={{ alignItems: 'center', marginTop: 32 }}>
                  <Text style={{ color: '#888', marginBottom: 12 }}>검색 결과가 없습니다</Text>
                  <TouchableOpacity style={styles.registerBtn} onPress={() => navigation.navigate('상품정보등록')}>
                    <Text style={styles.registerBtnText}>상품 직접 등록</Text>
                  </TouchableOpacity>
                </View>
              }
            />
            {/* 하단 전체상품보기 버튼 */}
            <TouchableOpacity
              style={{ marginTop: 16, backgroundColor: '#cba258', borderRadius: 12, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', elevation: 2 }}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('전체제품리스트')}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>전체상품보기</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
      {/* 상품 등록 모달 */}
      {showRegister && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView style={{ width: '100%' }} contentContainerStyle={{ alignItems: 'center', paddingBottom: 12 }}>
              <Text style={styles.modalTitle}>상품 등록</Text>
      <TextInput
                style={styles.modalInput}
                placeholder="상품명*"
                value={form.name}
                onChangeText={v => setForm({ ...form, name: v })}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="상품 용량/규격"
                value={form.desc}
                onChangeText={v => setForm({ ...form, desc: v })}
              />
              <View style={styles.modalPickerWrap}>
              <Picker
                selectedValue={form.category}
                onValueChange={v => setForm({ ...form, category: v })}
                  style={styles.modalPicker}
                  itemStyle={{ fontSize: 17 }}
              >
                  <Picker.Item label="카테고리*" value="" />
                  <Picker.Item label="식음료 & 간식류" value="food" />
                  <Picker.Item label="패션&잡화" value="fashion" />
                  <Picker.Item label="전통 공예품 & 액세서리" value="craft" />
                  <Picker.Item label="의약품" value="medicine" />
                  <Picker.Item label="뷰티 & 생활용품" value="beauty" />
                  <Picker.Item label="기타 기념품" value="other" />
              </Picker>
            </View>
            <TextInput
                style={styles.modalInput}
                placeholder="가격 (KRW)*"
                value={form.priceKrw}
                onChangeText={v => setForm({ ...form, priceKrw: v })}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="가격 (VND)*"
                value={form.priceVnd}
                onChangeText={v => setForm({ ...form, priceVnd: v })}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="구매일자 (YYYY-MM-DD)*"
                value={form.purchaseDate}
                onChangeText={v => setForm({ ...form, purchaseDate: v })}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="구매장소*"
                value={form.purchaseLocation}
                onChangeText={v => setForm({ ...form, purchaseLocation: v })}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="비밀번호* (삭제/수정용)"
                value={form.password}
                onChangeText={v => setForm({ ...form, password: v })}
                secureTextEntry
              />
              <TouchableOpacity style={styles.imagePickerBtn} onPress={onPickImage}>
                <FontAwesome5 name="image" size={18} color="#006241" />
                <Text style={styles.imagePickerBtnText}>이미지 등록</Text>
      </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={onSubmit}>
                <Text style={styles.modalSubmitBtnText}>등록</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowRegister(false)}>
                <Text style={styles.modalCancelBtnText}>취소</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
}

// 상품정보등록 페이지(카테고리 리스트에서 쓰던 등록 모달을 별도 페이지로 분리)
function ProductRegisterScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [exchangeRates, setExchangeRates] = useState(null);
  const [focusedField, setFocusedField] = useState(null);
  // 오늘 날짜를 YYYY-MM-DD 형식으로 가져오는 함수
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [form, setForm] = useState({
    name: '',
    desc: '',
    priceKrw: '',
    priceVnd: '',
    category: '',
    purchaseDate: getTodayDate(),
    purchaseLocation: '',
    password: '',
    image: null,
  });

  // 환율 데이터 가져오기
  const fetchExchangeRates = async () => {
    try {
      // KRW/VND 환율 조회
      const krwVndResponse = await axios.get(`${API_BASE_URL}/api/v1/exchange-rates`, {
        params: {
          from_currency: 'KRW',
          to_currency: 'VND'
        },
        timeout: 5000
      });
      
      // VND/KRW 환율 조회
      const vndKrwResponse = await axios.get(`${API_BASE_URL}/api/v1/exchange-rates`, {
        params: {
          from_currency: 'VND',
          to_currency: 'KRW'
        },
        timeout: 5000
      });
      
      if (krwVndResponse.data.success && krwVndResponse.data.data.rates.length > 0 &&
          vndKrwResponse.data.success && vndKrwResponse.data.data.rates.length > 0) {
        
        const krwVndRate = krwVndResponse.data.data.rates[0].rate;
        const vndKrwRate = vndKrwResponse.data.data.rates[0].rate;
        
        setExchangeRates({ 
          krw_vnd: krwVndRate,  // 1 KRW = X VND
          vnd_krw: vndKrwRate   // 1 VND = X KRW
        });
        console.log('환율 설정:', { krw_vnd: krwVndRate, vnd_krw: vndKrwRate });
      } else {
        console.log('환율 정보를 찾을 수 없습니다.');
        setExchangeRates(null);
      }
    } catch (error) {
      console.error('환율 조회 실패:', error);
      setExchangeRates(null);
    }
  };

  // 컴포넌트 마운트 시 환율 데이터 가져오기
  useEffect(() => {
    fetchExchangeRates();
  }, []);

  // KRW 가격 입력 시 VND 자동 계산
  const handleKrwPriceChange = (value) => {
    // 통화 기호 제거 후 숫자만 추출
    const numericValue = value.replace(/[^0-9]/g, '');
    
    // 천단위 구분기호 추가
    const formattedValue = formatNumberWithCommas(numericValue);
    
    setForm(prev => ({ ...prev, priceKrw: formattedValue }));
    
    // VND 자동 계산 (KRW → VND)
    if (numericValue && exchangeRates && exchangeRates.krw_vnd && exchangeRates.krw_vnd > 0) {
      const krwAmount = parseFloat(numericValue);
      if (!isNaN(krwAmount) && krwAmount > 0) {
        const vndAmount = Math.round(krwAmount * exchangeRates.krw_vnd);
        const formattedVnd = formatNumberWithCommas(vndAmount.toString());
        setForm(prev => ({ ...prev, priceVnd: formattedVnd }));
        console.log(`KRW ${krwAmount} → VND ${vndAmount} (환율: ${exchangeRates.krw_vnd})`);
      }
    } else if (numericValue && !exchangeRates) {
      console.log('환율 정보가 없어 자동 계산을 건너뜁니다.');
    }
  };

  // VND 가격 입력 시 KRW 자동 계산
  const handleVndPriceChange = (value) => {
    // 통화 기호 제거 후 숫자만 추출
    const numericValue = value.replace(/[^0-9]/g, '');
    
    // 천단위 구분기호 추가
    const formattedValue = formatNumberWithCommas(numericValue);
    
    setForm(prev => ({ ...prev, priceVnd: formattedValue }));
    
    // KRW 자동 계산 (VND → KRW)
    if (numericValue && exchangeRates && exchangeRates.vnd_krw && exchangeRates.vnd_krw > 0) {
      const vndAmount = parseFloat(numericValue);
      if (!isNaN(vndAmount) && vndAmount > 0) {
        const krwAmount = Math.round(vndAmount * exchangeRates.vnd_krw);
        const formattedKrw = formatNumberWithCommas(krwAmount.toString());
        setForm(prev => ({ ...prev, priceKrw: formattedKrw }));
        console.log(`VND ${vndAmount} → KRW ${krwAmount} (환율: ${exchangeRates.vnd_krw})`);
      }
    } else if (numericValue && !exchangeRates) {
      console.log('환율 정보가 없어 자동 계산을 건너뜁니다.');
    }
  };

  // 천단위 구분기호 추가 함수
  const formatNumberWithCommas = (text) => {
    if (!text) return '';
    const cleanText = text.replace(/[^0-9]/g, '');
    if (cleanText === '') return '';
    return cleanText.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // 통화 표시가 포함된 포맷팅 함수
  const formatCurrency = (text, currency) => {
    if (!text) return '';
    const formatted = formatNumberWithCommas(text);
    if (currency === 'KRW') {
      return formatted ? `${formatted}원` : '';
    } else if (currency === 'VND') {
      return formatted ? `${formatted}₫` : '';
    }
    return formatted;
  };
  const onSubmit = async () => {
    if (!form.name || !form.priceKrw || !form.priceVnd || !form.category || !form.purchaseDate || !form.purchaseLocation || !form.password) {
      alert('필수 항목을 입력해 주세요.');
      return;
    }
    
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('desc', form.desc);
      formData.append('priceKrw', form.priceKrw.replace(/,/g, ''));
      formData.append('priceVnd', form.priceVnd.replace(/,/g, ''));
      formData.append('category', form.category);
      formData.append('purchaseDate', form.purchaseDate);
      formData.append('purchaseLocation', form.purchaseLocation);
      formData.append('password', form.password);
      
      if (form.image) {
        formData.append('image', {
          uri: form.image.uri,
          type: form.image.type || 'image/jpeg',
          name: form.image.name || 'image.jpg'
        });
      }
      
      const response = await axios.post('http://172.30.1.67:3000/api/v1/products/vn-kr', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // 이미지 정보 확인
      if (response.data.data.image_info) {
        if (response.data.data.image_info.isDefault) {
          alert('상품이 성공적으로 등록되었습니다.\n기본 이미지가 설정되었습니다.\n관리자 승인 후 공개됩니다.');
        } else {
          alert(`상품이 성공적으로 등록되었습니다.\n이미지 크기: ${(response.data.data.image_info.size / 1024).toFixed(1)}KB\n압축률: ${response.data.data.image_info.compressionRatio}%\n관리자 승인 후 공개됩니다.`);
        }
      } else {
        alert('상품이 성공적으로 등록되었습니다. 관리자 승인 후 공개됩니다.');
      }
      
      navigation.goBack();
    } catch (error) {
      console.error('상품 등록 오류:', error);
      alert('상품 등록 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };
  // 갤러리에서 이미지 선택
  const pickFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('권한 필요', '갤러리 접근 권한이 필요합니다.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        // 경고 메시지 억제를 위한 주석
        // Note: MediaTypeOptions is deprecated but required for current expo-image-picker version
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setForm(prev => ({ ...prev, image: result.assets[0] }));
      }
    } catch (error) {
      console.error('갤러리 오류:', error);
      Alert.alert('오류', '갤러리를 사용할 수 없습니다.');
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1, backgroundColor: '#f7f7f7' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ alignItems: 'center', padding: 24, paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#006241', marginBottom: 18 }}>상품 정보 등록</Text>
      <TextInput style={styles.modalInput} placeholder="상품명*" value={form.name} onChangeText={v => setForm({ ...form, name: v })} />
      <TextInput style={styles.modalInput} placeholder="상품 용량/규격" value={form.desc} onChangeText={v => setForm({ ...form, desc: v })} />
      <View style={styles.modalPickerWrap}>
        <Picker selectedValue={form.category} onValueChange={v => setForm({ ...form, category: v })} style={styles.modalPicker} itemStyle={{ fontSize: 17 }}>
          <Picker.Item label="카테고리*" value="" />
          <Picker.Item label="식음료 & 간식류" value="food" />
          <Picker.Item label="패션&잡화" value="fashion" />
          <Picker.Item label="전통 공예품 & 액세서리" value="craft" />
          <Picker.Item label="의약품" value="medicine" />
          <Picker.Item label="뷰티 & 생활용품" value="beauty" />
          <Picker.Item label="기타 기념품" value="other" />
        </Picker>
      </View>
      <TextInput 
        style={styles.modalInput} 
        placeholder="가격 (KRW)*" 
        value={focusedField === 'krw' ? form.priceKrw : formatCurrency(form.priceKrw, 'KRW')} 
        onChangeText={handleKrwPriceChange} 
        onFocus={() => setFocusedField('krw')}
        onBlur={() => setFocusedField(null)}
        keyboardType="numeric" 
      />
      <TextInput 
        style={styles.modalInput} 
        placeholder="가격 (VND)*" 
        value={focusedField === 'vnd' ? form.priceVnd : formatCurrency(form.priceVnd, 'VND')} 
        onChangeText={handleVndPriceChange} 
        onFocus={() => setFocusedField('vnd')}
        onBlur={() => setFocusedField(null)}
        keyboardType="numeric" 
      />
      <TextInput 
        style={styles.modalInput} 
        placeholder="구매일자 (YYYY-MM-DD)*" 
        value={form.purchaseDate} 
        onChangeText={v => setForm({ ...form, purchaseDate: v })}
        returnKeyType="next"
        blurOnSubmit={false}
      />
      <TextInput 
        style={styles.modalInput} 
        placeholder="구매장소*" 
        value={form.purchaseLocation} 
        onChangeText={v => setForm({ ...form, purchaseLocation: v })}
        returnKeyType="next"
        blurOnSubmit={false}
      />
      <TextInput 
        style={styles.modalInput} 
        placeholder="비밀번호* (삭제/수정용)" 
        value={form.password} 
        onChangeText={v => setForm({ ...form, password: v })} 
        secureTextEntry
        returnKeyType="done"
        onSubmitEditing={() => {
          // 키보드 숨기기
          Keyboard.dismiss();
        }}
      />
      {/* 이미지 선택 버튼 */}
      <TouchableOpacity 
        style={styles.imagePickerBtn} 
        onPress={pickFromGallery}
      >
        <FontAwesome5 name="images" size={18} color="#006241" />
        <Text style={styles.imagePickerBtnText}>
          {form.image ? '이미지 변경' : '이미지 선택'}
        </Text>
      </TouchableOpacity>

      {/* 이미지 미리보기 */}
      <View style={{ width: '100%', marginBottom: 16 }}>
        <Image 
          source={form.image ? { uri: form.image.uri } : require('./assets/no-images.jpg')} 
          style={{ 
            width: '100%', 
            height: 200, 
            borderRadius: 12,
            backgroundColor: '#f0f0f0'
          }} 
          resizeMode="cover"
        />
        {form.image && (
          <TouchableOpacity 
            style={{ 
              position: 'absolute', 
              top: 8, 
              right: 8, 
              backgroundColor: 'rgba(0,0,0,0.6)', 
              borderRadius: 15, 
              width: 30, 
              height: 30, 
              justifyContent: 'center', 
              alignItems: 'center' 
            }}
            onPress={() => {
              setForm(prev => ({ ...prev, image: null }));
              // 기본 이미지로 돌아갔음을 사용자에게 알림
              Alert.alert('이미지 삭제', '기본 이미지로 변경되었습니다.');
            }}
          >
            <FontAwesome5 name="times" size={14} color="white" />
          </TouchableOpacity>
        )}
        {!form.image && (
          <View style={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            backgroundColor: 'rgba(0,0,0,0.7)',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 8
          }}>
            <Text style={{ color: 'white', fontSize: 12 }}>
              <FontAwesome5 name="info-circle" size={10} color="white" /> 기본 이미지
            </Text>
          </View>
        )}
      </View>
      <TouchableOpacity 
        style={[styles.modalSubmitBtn, loading && { opacity: 0.6 }]} 
        onPress={onSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" size="small" />
        ) : (
          <Text style={styles.modalSubmitBtnText}>등록</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity style={styles.modalCancelBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.modalCancelBtnText}>취소</Text>
      </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// 전체 제품리스트 페이지 (베트남→한국)
function VnKrAllProductListScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  // 모든 카테고리 데이터 합치기 (각 배열이 undefined일 경우 빈 배열로 보장)
  const allProducts = [
    ...(foodTop10 || []),
    ...(fashionTop10 || []),
    ...(craftTop10 || []),
    ...(medicineTop10 || []),
    ...(beautyTop10 || []),
    ...(otherTop10 || []),
  ];
  const [search, setSearch] = useState('');
  const filtered = allProducts.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase()) || item.desc.toLowerCase().includes(search.toLowerCase())
  );

  const renderProductItem = ({ item }) => (
    <TouchableOpacity 
      onPress={() => navigation.navigate('상품상세', { product: item, direction: 'vnkr' })} 
      style={styles.productCard}
      activeOpacity={0.9}
    >
      <Image 
        source={item.image ? { uri: item.image } : require('./assets/no-images.jpg')} 
        style={styles.productImage} 
      />
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.productDesc} numberOfLines={1}>{item.desc}</Text>
        <View style={styles.priceContainer}>
          <Text style={styles.productPriceKrw}>{item.priceKrw?.toLocaleString()}원</Text>
          <Text style={styles.productPriceVnd}>{item.priceVnd?.toLocaleString()}₫</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#F6FAF7' }}>
      {/* 검색창 */}
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, margin: 16, paddingHorizontal: 12, paddingVertical: 8, elevation: 2 }}>
        <FontAwesome5 name="search" size={18} color="#cba258" style={{ marginRight: 8 }} />
        <TextInput
          style={{ flex: 1, fontSize: 16, color: '#222', paddingVertical: 0 }}
          placeholder="상품명 또는 설명으로 검색..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#aaa"
        />
      </View>
      {/* 상품 리스트 */}
      <FlatList
        data={filtered || []}
        keyExtractor={(item, index) => `${item.id}_${index}`}
        renderItem={renderProductItem}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: '#888', marginTop: 40 }}>검색 결과가 없습니다.</Text>}
      />
    </View>
  );
}

// MiddleContentKrVn: 한국→베트남 탭 메인 콘텐츠 (검색창, 여행준비 필수품, 선물추천)
function MiddleContentKrVn() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F6FAF7' }}>
      <Text style={{ color: '#888', fontSize: 18 }}>한국→베트남 탭 콘텐츠(임시)</Text>
    </View>
  );
}

// 하단 탭 네비게이터 (베트남→한국)
function VnKrTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.starbucksGreen,
        tabBarInactiveTintColor: '#808080',
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopWidth: 0.5,
          borderTopColor: '#eee',
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === '식음료') iconName = 'mug-hot';
          else if (route.name === '패션') iconName = 'tshirt';
          else if (route.name === '공예') iconName = 'gem';
          else if (route.name === '의약품') iconName = 'pills';
          else if (route.name === '뷰티') iconName = 'spa';
          else if (route.name === '기타') iconName = 'gift';
          return <FontAwesome5 name={iconName} size={20} color={color} />;
        },
        tabBarLabelStyle: { fontSize: 11, marginBottom: 4 },
      })}
    >
      <Tab.Screen name="식음료" children={() => <CategoryListScreen data={foodTop10} direction="vnkr" />} />
      <Tab.Screen name="패션" children={() => <CategoryListScreen data={fashionTop10} direction="vnkr" />} />
      <Tab.Screen name="공예" children={() => <CategoryListScreen data={craftTop10} direction="vnkr" />} />
      <Tab.Screen name="의약품" children={() => <CategoryListScreen data={medicineTop10} direction="vnkr" />} />
      <Tab.Screen name="뷰티" children={() => <CategoryListScreen data={beautyTop10} direction="vnkr" />} />
      <Tab.Screen name="기타" children={() => <CategoryListScreen data={otherTop10} direction="vnkr" />} />
    </Tab.Navigator>
  );
}

// 한국→베트남 메인 탭 페이지(간단한 소개/메인)
function KrVnMainPage() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F6FAF7' }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#222', marginBottom: 12 }}>한국→베트남</Text>
      <Text style={{ color: '#666', fontSize: 16, textAlign: 'center', lineHeight: 24 }}>
        베트남 여행을 준비하는 분들을 위한 필수 정보와 추천 선물을 한 곳에 모았습니다!{"\n"}
        하단 탭에서 여행필수품과 선물추천을 확인해보세요.
      </Text>
    </View>
  );
}

// 하단 탭 네비게이터 (한국→베트남)
function KrVnTabs({ initialRouteName }) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  return (
    <Tab.Navigator
      initialRouteName={initialRouteName}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.starbucksGreen,
        tabBarInactiveTintColor: '#808080',
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopWidth: 0.5,
          borderTopColor: '#eee',
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === '여행필수품탭') iconName = 'suitcase-rolling';
          else if (route.name === '선물추천탭') iconName = 'gift';
          return <FontAwesome5 name={iconName} size={20} color={color} />;
        },
        tabBarLabelStyle: { fontSize: 11, marginBottom: 4 },
      })}
    >
      <Tab.Screen
        name="여행필수품탭"
        component={TravelEssentialsPageContentOnly}
        options={{ tabBarLabel: '여행필수품' }}
        listeners={{
          tabPress: e => {
            e.preventDefault();
            navigation.navigate('여행필수품');
          },
        }}
      />
      <Tab.Screen
        name="선물추천탭"
        component={GiftRecommendationPageContentOnly}
        options={{ tabBarLabel: '선물추천' }}
        listeners={{
          tabPress: e => {
            e.preventDefault();
            navigation.navigate('선물추천');
          },
        }}
      />
    </Tab.Navigator>
  );
}

// 여행필수품/선물추천 실제 콘텐츠만 분리
function TravelEssentialsPageContentOnly(props) {
  return <TravelEssentialsContent {...props} />;
}
function GiftRecommendationPageContentOnly(props) {
  return <GiftRecommendationContent {...props} />;
}

// 여행필수품 페이지(하단 탭 항상 표시, initialRouteName 지정)
function TravelEssentialsPage(props) {
  return (
    <View style={{ flex: 1 }}>
      <KrVnTabs initialRouteName="여행필수품탭" />
    </View>
  );
}
// 선물추천 페이지(하단 탭 항상 표시, initialRouteName 지정)
function GiftRecommendationPage(props) {
  return (
    <View style={{ flex: 1 }}>
      <KrVnTabs initialRouteName="선물추천탭" />
    </View>
  );
}

// 임시 스크린 추가
function VnKrPlaceholderScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f7f7f7' }}>
      <Text style={{ color: '#888', fontSize: 18 }}>현재 준비 중인 화면입니다.</Text>
    </View>
  );
}

// 커스텀 헤더 (UI/UX)
const CustomHeader = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Text style={styles.headerTitle}>현지얼마?</Text>
        </TouchableOpacity>
        <View style={styles.nav}>
          <TouchableOpacity
            onPress={() => navigation.navigate('베트남→한국')}
            style={styles.headerNavBtn}
            activeOpacity={0.85}
          >
            <Text style={styles.headerNavBtnText}>베트남→한국</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('한국→베트남')}
            style={[styles.headerNavBtn, { backgroundColor: '#cba258', marginLeft: 8 }]}
            activeOpacity={0.85}
          >
            <Text style={[styles.headerNavBtnText, { color: '#fff' }]}>한국→베트남</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// 한국->베트남 탭을 위한 통합 UI/UX 컴포넌트
function KrVnProductPageContent({ navigation, pageData }) {
  const { title, desc, mainImage, products } = pageData;
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.krVnPageContainer}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={[styles.krVnProductGrid, { paddingBottom: insets.bottom + 20 }]}
        ListHeaderComponent={
          <View style={styles.krVnHeader}>
            <Image source={{ uri: mainImage }} style={styles.krVnHeaderImage} />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.6)']}
              style={styles.krVnHeaderGradient}
            />
            <View style={styles.krVnHeaderTextContainer}>
              <Text style={styles.krVnHeaderTitle}>{title}</Text>
              <Text style={styles.krVnHeaderDesc}>{desc}</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('한국→베트남 상품상세', { product: item })}
            style={styles.krVnProductCard}
            activeOpacity={0.9}
          >
            <Image source={{ uri: item.image }} style={styles.krVnProductImage} />
            <View style={styles.krVnProductInfo}>
              <Text style={styles.krVnProductName} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.krVnProductPrice}>{item.price}</Text>
            </View>
          </TouchableOpacity>
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}


// 여행필수품 실제 콘텐츠
function TravelEssentialsContent({ navigation }) {
  const pageData = {
    mainImage: 'https://images.unsplash.com/photo-1528740561666-dc2479703592?q=80&w=2070&auto=format&fit=crop',
    title: '베트남 여행준비 필수품',
    desc: '베트남 여행을 더욱 쾌적하게 만들어줄 필수 아이템을 소개합니다! 현지에서 꼭 필요한 준비물만 모아 실속 있게 챙기세요.',
    products: [
      { id: 1, name: '휴대용 모기기피제', price: '8,500원', image: 'https://placehold.co/200x200/87ceeb/fff?text=모기기피제' },
      { id: 2, name: '강력 자외선 차단 선크림', price: '12,000원', image: 'https://placehold.co/200x200/fff/fad02e?text=선크림' },
      { id: 3, name: '여행용 멀티탭', price: '15,000원', image: 'https://placehold.co/200x200/fad02e/fff?text=멀티탭' },
      { id: 4, name: '메모리폼 목베개', price: '18,000원', image: 'https://placehold.co/200x200/fff/87ceeb?text=목베개' },
    ]
  };
  return <KrVnProductPageContent navigation={navigation} pageData={pageData} />;
}

// 선물추천 실제 콘텐츠
function GiftRecommendationContent({ navigation }) {
  const pageData = {
    mainImage: 'https://images.unsplash.com/photo-1599228133409-103b363342fb?q=80&w=1932&auto=format&fit=crop',
    title: '센스있는 베트남 선물',
    desc: '소중한 사람에게 전하고 싶은 베트남만의 특별한 선물을 모았습니다! 여행의 추억을 오래 간직할 수 있는 감성 아이템을 만나보세요.',
    products: [
      { id: 1, name: '베트남 전통 인형', price: '15,000원', image: 'https://placehold.co/200x200/ffb6c1/fff?text=전통인형' },
      { id: 2, name: '커플 우정 팔찌', price: '13,000원', image: 'https://placehold.co/200x200/fff/ffb6c1?text=팔찌' },
      { id: 3, name: '핸드메이드 라탄백', price: '28,000원', image: 'https://placehold.co/200x200/fad02e/fff?text=라탄백' },
      { id: 4, name: '베트남 커피 선물세트', price: '22,000원', image: 'https://placehold.co/200x200/87ceeb/fff?text=커피세트' },
    ]
  };
  return <KrVnProductPageContent navigation={navigation} pageData={pageData} />;
}

export default function App() {
  // 베트남→한국 전체 리스트용 데이터 합치기
  const vnkrAllData = [
    ...foodTop10,
    ...fashionTop10,
    ...craftTop10,
    ...medicineTop10,
    ...beautyTop10,
    ...otherTop10,
  ];
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="Home"
          screenOptions={({ navigation }) => ({
            header: () => <CustomHeader navigation={navigation} />,
            headerShown: true,
          })}
        >
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="베트남→한국" component={VnKrTabs} />
          <Stack.Screen name="전체제품리스트" component={VnKrAllProductListScreen} options={{ title: '전체 제품리스트' }} />
          <Stack.Screen name="한국→베트남" component={KrVnTabs} />
          <Stack.Screen name="여행필수품" component={TravelEssentialsPage} options={{ title: '여행필수품' }} />
          <Stack.Screen name="선물추천" component={GiftRecommendationPage} options={{ title: '선물추천' }} />
          <Stack.Screen name="상품상세" component={ProductDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen name="상품정보등록" component={ProductRegisterScreen} options={{ title: '상품 정보 등록' }} />
          <Stack.Screen name="상품목록" component={VnKrAllProductListScreen} options={{ headerShown: false }} />
          <Stack.Screen name="한국→베트남 상품상세" component={ProductDetailKrVnPage} options={{ title: '한국→베트남 상품상세' }} />
          <Stack.Screen name="환율계산기" component={ExchangeRateCalculator} options={{ headerShown: false }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightGray,
  },
  headerGradient: {
    paddingTop: 45,
    paddingBottom: 12,
    paddingHorizontal: 12,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  backButton: {
    position: 'absolute',
    top: 45,
    left: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  headerContent: {
    alignItems: 'center',
    marginTop: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#003300',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: Colors.gray,
    fontWeight: '500',
  },
  rateInfoCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    margin: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.black,
    marginLeft: 6,
  },
  rateContainer: {
    gap: 10,
  },
  rateItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  rateLabel: {
    fontSize: 13,
    color: Colors.gray,
    fontWeight: '500',
  },
  rateValue: {
    fontSize: 14,
    color: Colors.starbucksGold,
    fontWeight: 'bold',
  },
  rateDivider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 2,
  },
  calculatorCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    margin: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  inputSection: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 6,
  },
  inputWrapper: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.starbucksLightGold,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  amountInput: {
    fontSize: 15,
    color: Colors.black,
    fontWeight: '500',
  },
  currencySection: {
    marginBottom: 16,
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  currencySelect: {
    flex: 1,
  },
  currencyLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 5,
  },
  pickerWrapper: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.starbucksLightGold,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  pickerText: {
    fontSize: 13,
    color: Colors.black,
    fontWeight: '500',
  },
  pickerIcon: {
    marginLeft: 8,
    color: Colors.starbucksGold,
  },
  swapIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.starbucksLightGold,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.starbucksGold,
  },
  swapButton: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exchangeRateSection: {
    backgroundColor: '#f8f6f0',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.starbucksLightGold,
  },
  exchangeRateText: {
    fontSize: 14,
    color: Colors.starbucksDarkGold,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  resultSection: {
    marginBottom: 4,
  },
  resultLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 6,
  },
  resultCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Colors.starbucksLightGold,
  },
  resultAmount: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.black,
    flex: 1,
  },
  equalsIcon: {
    marginHorizontal: 10,
    color: Colors.starbucksGold,
  },
  resultConverted: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.starbucksGold,
    flex: 1,
    textAlign: 'right',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    width: '80%',
    maxWidth: 300,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.black,
    textAlign: 'center',
    marginBottom: 15,
  },
  modalOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalOptionText: {
    fontSize: 15,
    color: Colors.black,
    textAlign: 'center',
  },
  modalInput: {
    width: '100%',
    backgroundColor: '#f7f7f7',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    paddingVertical: 0,
    fontSize: 15,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#eee',
    color: '#222',
  },
  modalPickerWrap: {
    width: '100%',
    backgroundColor: '#f7f7f7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    paddingHorizontal: 12,
    paddingVertical: 0,
    height: 56,
    marginBottom: 8,
    justifyContent: 'center',
  },
  modalPicker: {
    width: '100%',
    height: '100%',
    fontSize: 17,
    color: '#222',
    backgroundColor: '#f7f7f7',
    borderRadius: 8,
    borderWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  imagePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e3f1ea',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    width: '100%',
    justifyContent: 'center',
  },
  imagePickerBtnText: {
    color: '#006241',
    fontWeight: 'bold',
    fontSize: 15,
    marginLeft: 8,
  },
  modalSubmitBtn: {
    backgroundColor: '#006241',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    marginTop: 6,
    width: '100%',
  },
  modalSubmitBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  modalCancelBtn: {
    backgroundColor: '#eee',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    marginTop: 6,
    width: '100%',
  },
  modalCancelBtnText: {
    color: '#666',
    fontWeight: 'bold',
    fontSize: 15,
  },
  // AllProductListScreen Styles
  allProductContainer: {
    flex: 1,
    backgroundColor: '#f7f7f7',
  },
  allProductHeader: {
    backgroundColor: '#fff',
    paddingVertical: 18,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  allProductHeaderTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#006241',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginHorizontal: 18,
    marginVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#eee',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  allProductSearchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: '#222',
  },
  allProductListContent: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  productCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    margin: 6,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    backgroundColor: '#eee',
    marginBottom: 10,
  },
  productInfo: {
    width: '100%',
  },
  productName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#006241',
    marginBottom: 4,
    minHeight: 40, // 2줄 높이 확보
  },
  productDesc: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  priceContainer: {
    marginTop: 'auto',
  },
  productPriceKrw: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#cba258',
  },
  productPriceVnd: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  emptyListText: {
    color: '#888',
    textAlign: 'center',
    marginTop: 48,
    fontSize: 16,
  },

  // KrVnProductPageContent Styles
  krVnPageContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  krVnHeader: {
    width: '100%',
    height: 220,
    marginBottom: 24, // 그리드와의 간격
  },
  krVnHeaderImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  krVnHeaderGradient: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  krVnHeaderTextContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
  },
  krVnHeaderTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    marginBottom: 8,
  },
  krVnHeaderDesc: {
    fontSize: 16,
    color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    lineHeight: 24,
  },
  krVnProductGrid: {
    paddingHorizontal: 12,
  },
  krVnProductCard: {
    flex: 0.5,
    backgroundColor: '#fff',
    borderRadius: 16,
    margin: 6,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  krVnProductImage: {
    width: '100%',
    height: 150,
  },
  krVnProductInfo: {
    padding: 12,
  },
  krVnProductName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    minHeight: 42, // 2줄 높이 확보
  },
  krVnProductPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#cba258', // 골드 색상 적용
  },

  // ProductDetailKrVnPage Styles (Starbucks Theme)
  pdpHeader: {
    width: '100%',
    height: 300,
    backgroundColor: '#f0f0f0',
  },
  pdpImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  pdpBackButton: {
    position: 'absolute',
    left: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  pdpContentContainer: {
    padding: 20,
  },
  pdpTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 8,
  },
  pdpSpec: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  pdpTagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  pdpTag: {
    backgroundColor: '#f3f4f6',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  pdpTagText: {
    color: '#555',
    fontSize: 13,
    fontWeight: '500',
  },
  pdpDivider: {
    height: 1,
    backgroundColor: '#e5e5e5',
    marginVertical: 12,
  },
  pdpDesc: {
    fontSize: 16,
    lineHeight: 26,
    color: '#333',
  },
  pdpCtaWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    elevation: 10,
  },
  pdpPriceContainer: {
    flex: 1,
  },
  pdpPriceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  pdpPrice: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#cba258', // 골드 색상 적용
  },
  pdpCtaButton: {
    backgroundColor: '#cba258', // 골드 색상 적용
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  pdpCtaButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  // 환율 계산기 스타일
  headerWrapper: {
    backgroundColor: Colors.starbucksGreen,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 60, 
    paddingHorizontal: 15,
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: 'bold',
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerNavBtn: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 7,
    marginLeft: 0,
    marginRight: 0,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  headerNavBtnText: {
    color: '#006241',
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  rankCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#006241',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  rankText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17,
  },
  rankTextGold: {
    color: '#cba258',
    fontWeight: 'bold',
    fontSize: 17,
  },
  image: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: '#eee',
    marginRight: 16,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#006241',
    marginBottom: 2,
  },
  desc: {
    fontSize: 13,
    color: '#444',
  },
  price: {
    fontSize: 15,
    color: '#cba258',
    fontWeight: 'bold',
    marginTop: 2,
  },
  tag: {
    fontSize: 12,
    color: '#e57373',
    fontWeight: 'bold',
    marginTop: 2,
  },
  bottomButtonWrap: {
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bottomButton: {
    backgroundColor: '#006241',
    borderRadius: 24,
    paddingHorizontal: 36,
    paddingVertical: 14,
    marginTop: 8,
    marginBottom: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  bottomButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17,
    letterSpacing: 1,
  },
  vnkrCard: {
    flex: 1,
    margin: 4,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    alignItems: 'center',
    overflow: 'hidden',
  },
  vnkrImage: {
    width: '100%',
    height: 140,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    marginBottom: 12,
  },
  vnkrInfo: {
    width: '100%',
    alignItems: 'center',
  },
  vnkrName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#006241',
    marginBottom: 6,
    textAlign: 'center',
    minHeight: 36, // 2줄 높이 확보
    lineHeight: 18,
  },
  vnkrPrice: {
    fontSize: 15,
    color: '#cba258',
    fontWeight: 'bold',
    marginBottom: 2,
  },
  vnkrPriceVnd: {
    fontSize: 11,
    color: '#888',
    marginBottom: 4,
  },
  vnkrTag: {
    fontSize: 10,
    color: '#e57373',
    fontWeight: 'bold',
    backgroundColor: '#ffebee',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  registerBtn: {
    backgroundColor: '#006241',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 32,
    marginTop: 16,
    marginBottom: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  registerBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  searchWrap: {
    marginHorizontal: 18,
    marginVertical: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: '#222',
  },
});

// 한국→베트남 상품정보(상세) 페이지 (스타벅스 스타일)
function ProductDetailKrVnPage({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const product = route?.params?.product || {
    name: '강력 자외선 차단 선크림',
    price: '12,000원',
    image: 'https://images.unsplash.com/photo-1556228852-6d45a7ae2669?q=80&w=1964&auto=format&fit=crop',
    desc: '베트남 여행에 꼭 필요한 강력 자외선 차단 선크림! 땀과 물에 강해 야외 활동에도 OK. 산뜻한 발림성과 높은 차단력으로 현지에서도 인기 만점!',
    spec: 'SPF50+ PA++++ / 50ml',
    tags: ['여행필수품', '자외선차단', '베트남'],
    coupangUrl: 'https://www.coupang.com/'
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }} // CTA 버튼 공간 확보
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pdpHeader}>
          <Image source={{ uri: product.image }} style={styles.pdpImage} />
          <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.pdpBackButton, { top: insets.top + 10 }]}>
            <FontAwesome5 name="arrow-left" size={20} color="#333" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.pdpContentContainer}>
          <Text style={styles.pdpTitle}>{product.name}</Text>
          <Text style={styles.pdpSpec}>{product.spec}</Text>
          <View style={styles.pdpTagContainer}>
            {product.tags && product.tags.map(tag => (
              <View key={tag} style={styles.pdpTag}>
                <Text style={styles.pdpTagText}>#{tag}</Text>
              </View>
            ))}
          </View>
          <View style={styles.pdpDivider} />
          <Text style={styles.pdpDesc}>{product.desc}</Text>
        </View>
      </ScrollView>

      <View style={[styles.pdpCtaWrapper, { paddingBottom: insets.bottom + 10 }]}>
        <View style={styles.pdpPriceContainer}>
          <Text style={styles.pdpPriceLabel}>주문금액</Text>
          <Text style={styles.pdpPrice}>{product.price}</Text>
        </View>
        <TouchableOpacity
          style={styles.pdpCtaButton}
          onPress={() => { 
            if (product.coupangUrl) {
              Linking.openURL(product.coupangUrl);
            } else {
              Linking.openURL('https://www.coupang.com/');
            }
          }}
        >
          <Text style={styles.pdpCtaButtonText}>구매하기</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

