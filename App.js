import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, View, FlatList, Image, TextInput, ScrollView, Platform, ActionSheetIOS } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeScreen from './HomeScreen';
import { FontAwesome5 } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import Swiper from 'react-native-swiper';

const Colors = {
  starbucksGreen: '#006241',
  white: '#ffffff',
};

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// 더미 데이터 (카테고리별)
const foodTop10 = [
  { id: '1', name: '베트남 커피', priceKrw: 8000, priceVnd: 144000, desc: '고급 로부스타 원두', tag: 'NEW' },
  { id: '2', name: '쌀국수 면', priceKrw: 5000, priceVnd: 90000, desc: '쫄깃한 쌀국수', tag: '추천' },
  { id: '3', name: '코코넛 젤리', priceKrw: 4500, priceVnd: 81000, desc: '달콤한 디저트', tag: '스페셜매장' },
  { id: '4', name: '건망고', priceKrw: 6000, priceVnd: 108000, desc: '자연 그대로의 맛', tag: '' },
  { id: '5', name: '땅콩과자', priceKrw: 3500, priceVnd: 63000, desc: '고소한 땅콩과자', tag: '' },
  { id: '6', name: '초콜릿', priceKrw: 7000, priceVnd: 126000, desc: '베트남산 카카오', tag: '' },
  { id: '7', name: '견과류 믹스', priceKrw: 9000, priceVnd: 162000, desc: '건강한 간식', tag: '' },
  { id: '8', name: '라이스 크래커', priceKrw: 4000, priceVnd: 72000, desc: '바삭한 쌀과자', tag: '' },
  { id: '9', name: '망고 젤리', priceKrw: 4800, priceVnd: 86400, desc: '상큼한 망고맛', tag: '' },
  { id: '10', name: '코코넛 칩', priceKrw: 5200, priceVnd: 93600, desc: '달콤한 코코넛칩', tag: '' },
];
const fashionTop10 = [
  { id: '1', name: '아오자이', priceKrw: 25000, priceVnd: 450000, desc: '베트남 전통 의상', tag: 'NEW' },
  { id: '2', name: '크록스', priceKrw: 18000, priceVnd: 324000, desc: '편안한 샌들', tag: '' },
  { id: '3', name: '가방', priceKrw: 22000, priceVnd: 396000, desc: '핸드메이드 가방', tag: '' },
  { id: '4', name: '선글라스', priceKrw: 12000, priceVnd: 216000, desc: '트렌디한 선글라스', tag: '' },
  { id: '5', name: '티셔츠', priceKrw: 8000, priceVnd: 144000, desc: '기념 티셔츠', tag: '' },
  { id: '6', name: '모자', priceKrw: 7000, priceVnd: 126000, desc: '베트남 스타일 모자', tag: '' },
  { id: '7', name: '지갑', priceKrw: 10000, priceVnd: 180000, desc: '가죽 지갑', tag: '' },
  { id: '8', name: '양말', priceKrw: 3000, priceVnd: 54000, desc: '귀여운 양말', tag: '' },
  { id: '9', name: '벨트', priceKrw: 6000, priceVnd: 108000, desc: '심플 벨트', tag: '' },
  { id: '10', name: '스카프', priceKrw: 5000, priceVnd: 90000, desc: '컬러풀 스카프', tag: '' },
];
const craftTop10 = [
  { id: '1', name: '라크웨어', priceKrw: 15000, priceVnd: 270000, desc: '전통 공예품', tag: '추천' },
  { id: '2', name: '진주 목걸이', priceKrw: 30000, priceVnd: 540000, desc: '베트남산 진주', tag: '' },
  { id: '3', name: '랜턴', priceKrw: 8000, priceVnd: 144000, desc: '호이안 랜턴', tag: '' },
  { id: '4', name: '도자기', priceKrw: 12000, priceVnd: 216000, desc: '수공예 도자기', tag: '' },
  { id: '5', name: '나무 조각', priceKrw: 10000, priceVnd: 180000, desc: '핸드메이드 조각', tag: '' },
  { id: '6', name: '자개함', priceKrw: 20000, priceVnd: 360000, desc: '고급 자개함', tag: '' },
  { id: '7', name: '바구니', priceKrw: 5000, priceVnd: 90000, desc: '라탄 바구니', tag: '' },
  { id: '8', name: '부채', priceKrw: 3000, priceVnd: 54000, desc: '전통 부채', tag: '' },
  { id: '9', name: '도장', priceKrw: 4000, priceVnd: 72000, desc: '이름 도장', tag: '' },
  { id: '10', name: '팔찌', priceKrw: 6000, priceVnd: 108000, desc: '핸드메이드 팔찌', tag: '' },
];
const medicineTop10 = [
  { id: '1', name: '비판텐', priceKrw: 7000, priceVnd: 126000, desc: '상처 치료 연고', tag: '추천' },
  { id: '2', name: '샤론파스', priceKrw: 5000, priceVnd: 90000, desc: '파스', tag: '' },
  { id: '3', name: '소화제', priceKrw: 4000, priceVnd: 72000, desc: '소화 기능 개선', tag: '' },
  { id: '4', name: '비타민C', priceKrw: 6000, priceVnd: 108000, desc: '면역력 강화', tag: '' },
  { id: '5', name: '타이레놀', priceKrw: 8000, priceVnd: 144000, desc: '진통제', tag: '' },
  { id: '6', name: '파라세타몰', priceKrw: 3500, priceVnd: 63000, desc: '해열제', tag: '' },
  { id: '7', name: '코감기약', priceKrw: 4500, priceVnd: 81000, desc: '감기약', tag: '' },
  { id: '8', name: '멀미약', priceKrw: 2500, priceVnd: 45000, desc: '멀미 방지', tag: '' },
  { id: '9', name: '비염약', priceKrw: 5500, priceVnd: 99000, desc: '비염 완화', tag: '' },
  { id: '10', name: '파스(대형)', priceKrw: 9000, priceVnd: 162000, desc: '대형 파스', tag: '' },
];
const beautyTop10 = [
  { id: '1', name: '마스크팩', priceKrw: 2000, priceVnd: 36000, desc: '피부 진정', tag: 'NEW' },
  { id: '2', name: '미백크림', priceKrw: 12000, priceVnd: 216000, desc: '미백 효과', tag: '' },
  { id: '3', name: '치약', priceKrw: 3000, priceVnd: 54000, desc: '구강 관리', tag: '' },
  { id: '4', name: '향수', priceKrw: 15000, priceVnd: 270000, desc: '베트남 향수', tag: '' },
  { id: '5', name: '샴푸', priceKrw: 5000, priceVnd: 90000, desc: '모발 관리', tag: '' },
  { id: '6', name: '비누', priceKrw: 2500, priceVnd: 45000, desc: '천연 비누', tag: '' },
  { id: '7', name: '핸드크림', priceKrw: 4000, priceVnd: 72000, desc: '손 보습', tag: '' },
  { id: '8', name: '로션', priceKrw: 6000, priceVnd: 108000, desc: '피부 보습', tag: '' },
  { id: '9', name: '클렌징폼', priceKrw: 7000, priceVnd: 126000, desc: '세안제', tag: '' },
  { id: '10', name: '마스크(대형)', priceKrw: 3500, priceVnd: 63000, desc: '대형 마스크', tag: '' },
];
const otherTop10 = [
  { id: '1', name: '박물관 기념품', priceKrw: 10000, priceVnd: 180000, desc: '기념품', tag: '' },
  { id: '2', name: '포토북', priceKrw: 8000, priceVnd: 144000, desc: '여행 포토북', tag: '' },
  { id: '3', name: '티켓', priceKrw: 5000, priceVnd: 90000, desc: '입장권/티켓', tag: '' },
  { id: '4', name: '퍼즐', priceKrw: 6000, priceVnd: 108000, desc: '기념 퍼즐', tag: '' },
  { id: '5', name: '엽서', priceKrw: 2000, priceVnd: 36000, desc: '여행 엽서', tag: '' },
  { id: '6', name: '자석', priceKrw: 3000, priceVnd: 54000, desc: '기념 자석', tag: '' },
  { id: '7', name: '키링', priceKrw: 4000, priceVnd: 72000, desc: '여행 키링', tag: '' },
  { id: '8', name: '스티커', priceKrw: 1500, priceVnd: 27000, desc: '기념 스티커', tag: '' },
  { id: '9', name: '노트', priceKrw: 2500, priceVnd: 45000, desc: '기념 노트', tag: '' },
  { id: '10', name: '머그컵', priceKrw: 5500, priceVnd: 99000, desc: '여행 머그컵', tag: '' },
];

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
function CategoryListScreen({ data, direction }) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [form, setForm] = useState({
    name: '', desc: '', priceKrw: '', priceVnd: '', category: '', purchaseDate: '', purchaseLocation: '', password: '', image: null,
  });
  const filteredList = data.filter(item =>
    item.name.includes(search) || item.desc.includes(search)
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
  return (
    <View style={{ flex: 1, backgroundColor: '#f7f7f7' }}>
      {/* direction==='krvn' Swiper/카드 */}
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
      <View style={{ flex: 1, padding: 16 }}>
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
          keyExtractor={item => item.id}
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
  const [form, setForm] = useState({
    name: '',
    desc: '',
    priceKrw: '',
    priceVnd: '',
    category: '',
    purchaseDate: '',
    purchaseLocation: '',
    password: '',
    image: null,
  });
  const onSubmit = () => {
    if (!form.name || !form.priceKrw || !form.priceVnd || !form.category || !form.purchaseDate || !form.purchaseLocation || !form.password) {
      alert('필수 항목을 입력해 주세요.');
      return;
    }
    alert('상품이 등록되었습니다! (실제 저장은 추후 구현)');
    navigation.goBack();
  };
  const onPickImage = () => {
    alert('이미지 등록 기능은 추후 구현됩니다.');
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f7f7f7' }} contentContainerStyle={{ alignItems: 'center', padding: 24, paddingBottom: insets.bottom + 32 }}>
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
      <TextInput style={styles.modalInput} placeholder="가격 (KRW)*" value={form.priceKrw} onChangeText={v => setForm({ ...form, priceKrw: v })} keyboardType="numeric" />
      <TextInput style={styles.modalInput} placeholder="가격 (VND)*" value={form.priceVnd} onChangeText={v => setForm({ ...form, priceVnd: v })} keyboardType="numeric" />
      <TextInput style={styles.modalInput} placeholder="구매일자 (YYYY-MM-DD)*" value={form.purchaseDate} onChangeText={v => setForm({ ...form, purchaseDate: v })} />
      <TextInput style={styles.modalInput} placeholder="구매장소*" value={form.purchaseLocation} onChangeText={v => setForm({ ...form, purchaseLocation: v })} />
      <TextInput style={styles.modalInput} placeholder="비밀번호* (삭제/수정용)" value={form.password} onChangeText={v => setForm({ ...form, password: v })} secureTextEntry />
      <TouchableOpacity style={styles.imagePickerBtn} onPress={onPickImage}>
        <FontAwesome5 name="image" size={18} color="#006241" />
        <Text style={styles.imagePickerBtnText}>이미지 등록</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.modalSubmitBtn} onPress={onSubmit}>
        <Text style={styles.modalSubmitBtnText}>등록</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.modalCancelBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.modalCancelBtnText}>취소</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// 전체 제품리스트 페이지 (베트남→한국)
function VnKrAllProductListScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  // 모든 카테고리 데이터 합치기
  const allProducts = [
    ...foodTop10,
    ...fashionTop10,
    ...craftTop10,
    ...medicineTop10,
    ...beautyTop10,
    ...otherTop10,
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
    <View style={styles.allProductContainer}>
      {/* 상단 고정 헤더 */}
      <View style={[styles.allProductHeader, { paddingTop: insets.top }]}>
        <Text style={styles.allProductHeaderTitle}>전체 제품리스트</Text>
      </View>
      {/* 검색창 */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          position: 'relative',
          marginHorizontal: 16,
          backgroundColor: '#F6FAF7',
          paddingTop: 18,
          paddingBottom: 8,
          borderRadius: 10,
        }}
      >
        <FontAwesome5 name="search" size={18} color={search.length > 0 ? '#006241' : '#A0AEC0'} style={{ position: 'absolute', left: 16, zIndex: 1 }} />
        <TextInput
          style={{ flex: 1, backgroundColor: '#fff', borderRadius: 999, paddingLeft: 40, paddingRight: 16, height: 46, fontSize: 16, color: '#222', borderWidth: 2, borderColor: search.length > 0 ? '#006241' : 'transparent', shadowColor: '#006241', shadowOpacity: search.length > 0 ? 0.08 : 0, shadowRadius: 6, elevation: search.length > 0 ? 2 : 0 }}
          placeholder="어떤 상품을 찾으시나요?"
          placeholderTextColor="#A0AEC0"
          value={search}
          onChangeText={setSearch}
        />
      </View>
      {/* 리스트 */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id + item.name}
        renderItem={renderProductItem}
        numColumns={2}
        contentContainerStyle={[styles.allProductListContent, { paddingBottom: insets.bottom + 24 }]}
        ListEmptyComponent={<Text style={styles.emptyListText}>검색 결과가 없습니다</Text>}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

// MiddleContentKrVn: 한국→베트남 탭 메인 콘텐츠 (검색창, 여행준비 필수품, 선물추천)
function MiddleContentKrVn() {
  const navigation = useNavigation();
  const [search, setSearch] = React.useState('');
  const [isFocused, setIsFocused] = React.useState(false);
  const travelEssentials = [
    { id: '1', name: '강력 자외선 차단 선크림', price: '12,000원', imageUrl: 'https://placehold.co/300x300/E2F0CB/87A96B?text=선크림' },
    { id: '2', name: '휴대용 모기기피제', price: '8,500원', imageUrl: 'https://placehold.co/300x300/D4E2D4/4F6F52?text=모기기피제' },
    { id: '3', name: '여행용 만능 멀티탭', price: '15,000원', imageUrl: 'https://placehold.co/300x300/C3E2C2/5E8C61?text=여행용+멀티탭' },
    { id: '4', name: '푹신한 메모리폼 목베개', price: '18,000원', imageUrl: 'https://placehold.co/300x300/F0EBE3/7D7463?text=목베개' },
  ];
  const giftIdeas = [
    { id: '1', name: '천연 소가죽 수제 지갑', price: '35,000원', imageUrl: 'https://placehold.co/300x300/EAD9D5/5C4B51?text=수제+가죽지갑' },
    { id: '2', name: '12가지맛 마카롱 세트', price: '22,000원', imageUrl: 'https://placehold.co/300x300/FAD2E1/9D8189?text=마카롱+세트' },
    { id: '3', name: '숲속향 천연 디퓨저', price: '25,000원', imageUrl: 'https://placehold.co/300x300/D1E8E2/4A6C6F?text=디퓨저' },
    { id: '4', name: '보습가득 핸드크림 세트', price: '19,900원', imageUrl: 'https://placehold.co/300x300/FFF2CC/D6B85A?text=핸드크림' },
  ];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F6FAF7' }} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
      {/* 검색창 */}
      <View style={{ flexDirection: 'row', alignItems: 'center', position: 'relative', marginHorizontal: 16, backgroundColor: '#F6FAF7', paddingTop: 18, paddingBottom: 8, borderRadius: 10 }}>
        <FontAwesome5 name="search" size={18} color={isFocused ? '#006241' : '#A0AEC0'} style={{ position: 'absolute', left: 16, zIndex: 1 }} />
        <TextInput
          style={{ flex: 1, backgroundColor: '#fff', borderRadius: 999, paddingLeft: 40, paddingRight: 16, height: 46, fontSize: 16, color: '#222', borderWidth: 2, borderColor: isFocused ? '#006241' : 'transparent', shadowColor: '#006241', shadowOpacity: isFocused ? 0.08 : 0, shadowRadius: 6, elevation: isFocused ? 2 : 0 }}
          placeholder="어떤 상품을 찾으시나요?"
          placeholderTextColor="#A0AEC0"
          value={search}
          onChangeText={setSearch}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </View>
      {/* 여행준비 필수품 */}
      <View style={{ marginTop: 28 }}>
        <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#006241', marginBottom: 4, marginLeft: 8, letterSpacing: -0.5 }}>베트남 여행준비 필수품 🇻🇳</Text>
        <Text style={{ color: '#6B7280', fontSize: 15, marginBottom: 18, marginLeft: 8, fontWeight: '500' }}>미리 준비해서 내상없는 여행하세요!</Text>
        <FlatList
          data={travelEssentials}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 20, paddingHorizontal: 12 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => navigation.navigate('상품목록', { themeName: '여행 필수품' })}
              style={{ width: 170, backgroundColor: '#fff', borderRadius: 22, shadowColor: '#006241', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.10, shadowRadius: 10, elevation: 4, marginBottom: 2, marginTop: 2, marginRight: 0, overflow: 'hidden', alignItems: 'center', paddingBottom: 14 }}
              activeOpacity={0.85}
            >
              <View style={{ width: 170, height: 110, borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: 'hidden' }}>
                <Image source={{ uri: item.imageUrl }} style={{ width: 170, height: 110, resizeMode: 'cover' }} />
                <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 36, backgroundColor: 'rgba(0,98,65,0.13)' }} />
              </View>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#222', marginTop: 14, marginBottom: 2, textAlign: 'center', letterSpacing: -0.5 }} numberOfLines={1}>{item.name}</Text>
              <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#006241', marginTop: 2, textAlign: 'center' }}>{item.price}</Text>
            </TouchableOpacity>
          )}
        />
      </View>
      {/* 선물 추천 */}
      <View style={{ marginTop: 44 }}>
        <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#006241', marginBottom: 4, marginLeft: 8, letterSpacing: -0.5 }}>고마운 분이나 연인을 위한 선물 💝</Text>
        <Text style={{ color: '#6B7280', fontSize: 15, marginBottom: 18, marginLeft: 8, fontWeight: '500' }}>베트남 갈때 생각나는 분을 위한 선물 꼭 챙겨가세요</Text>
        <FlatList
          data={giftIdeas}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 20, paddingHorizontal: 12 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => navigation.navigate('상품목록', { themeName: '센스있는 K-선물' })}
              style={{ width: 170, backgroundColor: '#fff', borderRadius: 22, shadowColor: '#006241', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.10, shadowRadius: 10, elevation: 4, marginBottom: 2, marginTop: 2, marginRight: 0, overflow: 'hidden', alignItems: 'center', paddingBottom: 14 }}
              activeOpacity={0.85}
            >
              <View style={{ width: 170, height: 110, borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: 'hidden' }}>
                <Image source={{ uri: item.imageUrl }} style={{ width: 170, height: 110, resizeMode: 'cover' }} />
                <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 36, backgroundColor: 'rgba(0,98,65,0.13)' }} />
              </View>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#222', marginTop: 14, marginBottom: 2, textAlign: 'center', letterSpacing: -0.5 }} numberOfLines={1}>{item.name}</Text>
              <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#006241', marginTop: 2, textAlign: 'center' }}>{item.price}</Text>
            </TouchableOpacity>
          )}
        />
      </View>
    </ScrollView>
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

// 하단 탭 네비게이터 (한국→베트남)
function KrVnTabs() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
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
          if (route.name === '여행필수품') iconName = 'suitcase-rolling';
          else if (route.name === '선물추천') iconName = 'gift';
          return <FontAwesome5 name={iconName} size={20} color={color} />;
        },
        tabBarLabelStyle: { fontSize: 11, marginBottom: 4 },
      })}
    >
      <Tab.Screen
        name="여행필수품"
        children={() => <MiddleContentKrVn />}
        listeners={{
          tabPress: e => {
            e.preventDefault();
            navigation.navigate('여행필수품');
          },
        }}
      />
      <Tab.Screen
        name="선물추천"
        children={() => <MiddleContentKrVn />}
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

// 여행필수품 독립 페이지
function TravelEssentialsPage({ navigation }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#F6FAF7' }}>
      <CustomHeader navigation={navigation} />
      {/* 중단 공백 */}
      <View style={{ flex: 1 }} />
    </View>
  );
}

// 선물추천 독립 페이지
function GiftRecommendationPage({ navigation }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#F6FAF7' }}>
      <CustomHeader navigation={navigation} />
      {/* 중단 공백 */}
      <View style={{ flex: 1 }} />
    </View>
  );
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
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Home"
        screenOptions={({ navigation }) => ({
          header: () => <CustomHeader navigation={navigation} />, // 공용 헤더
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
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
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
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 14,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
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
  searchWrap: {
    marginBottom: 14,
  },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#eee',
    color: '#222',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  registerBtn: {
    backgroundColor: '#006241',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
    marginTop: 10,
  },
  registerBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '85%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#006241',
    marginBottom: 10,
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
});
