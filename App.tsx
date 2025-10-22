import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  FlatList,
  Alert,
  Modal,
  Pressable,
  ListRenderItem,
  GestureResponderEvent,
} from 'react-native';

// --- Type Definitions ---

/** Defines the structure for a menu item */
interface MenuItem {
  id: string;
  name: string;
  course: string;
  addOn: string;
  price: number;
}

/** Defines the custom navigation object used throughout the app */
interface SimpleNavigation {
  navigate: (name: ScreenName, params?: { item?: MenuItem }) => void;
  goBack: () => void;
  popToTop: () => void;
}

/** Defines the route object passed to screens */
interface RouteProps {
  route: {
    params: {
      item?: MenuItem;
    };
  };
}

/** All possible screen names */
type ScreenName = 'Home' | 'MenuTabs' | 'SelectedCourse' | 'Payment' | 'Unknown';

/** Defines the structure for a screen component */
interface ScreenProps extends Partial<RouteProps> {
  navigation: SimpleNavigation;
  // Specific props for AddMenuItemScreen/MenuTabsWrapper
  addItem?: (item: MenuItem) => void;
  menuItems?: MenuItem[];
}

// --- Data ---
const COURSES: string[] = ['Starter', 'Main', 'Dessert', 'Beverage'];
const ADDONS: string[] = ['Extra Sauce', 'Salad', 'Fries', 'None'];

// --- Utility Components ---

interface CustomButtonProps {
  title: string;
  onPress: (event: GestureResponderEvent) => void;
  style?: object;
  textStyle?: object;
}

/** Reusable Button component */
function CustomButton({ title, onPress, style, textStyle }: CustomButtonProps) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.button, style]}>
      <Text style={[styles.buttonText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

/** Simple Card component for menu items */
function MenuCard({ item, onSelect }: MenuCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onSelect(item)}>
      <View style={styles.cardContent}>
        <View style={styles.thumbnailPlaceholder} />
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardSubtitle}>
            {item.course} • {item.addOn || 'No add-ons'}
          </Text>
          <Text style={styles.cardPrice}>R {item.price.toFixed(2)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

interface SimpleSelectProps {
  label: string;
  options: string[];
  value: string;
  onValueChange: (value: string) => void;
}

/**
 * SimpleSelect implemented as a class component (as per original JS)
 * This is fine, but in modern RN/TS, this would typically be a functional
 * component using useState for 'open' state.
 */
class SimpleSelect extends React.Component<SimpleSelectProps, { open: boolean }> {
  constructor(props: SimpleSelectProps) {
    super(props);
    this.state = { open: false };
  }

  open = () => this.setState({ open: true });
  close = () => this.setState({ open: false });

  render() {
    const { label, options, value, onValueChange } = this.props;
    const { open } = this.state;

    return (
      <View style={{ marginTop: 6 }}>
        <Text style={styles.label}>{label}</Text>
        <TouchableOpacity style={styles.pickerWrapper} onPress={this.open}>
          <View style={{ padding: 12 }}>
            <Text>{value}</Text>
          </View>
        </TouchableOpacity>

        <Modal visible={open} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={{ fontWeight: '700', fontSize: 18, marginBottom: 8 }}>{label}</Text>
              <FlatList
                data={options}
                keyExtractor={(item) => item}
                renderItem={({ item }: { item: string }) => (
                  <Pressable
                    onPress={() => {
                      onValueChange && onValueChange(item);
                      this.close();
                    }}
                    style={({ pressed }) => [styles.optionRow, pressed && { opacity: 0.6 }]}
                  >
                    <Text style={{ fontSize: 16 }}>{item}</Text>
                  </Pressable>
                )}
              />

              <View style={{ height: 12 }} />
              <CustomButton title="Close" onPress={this.close} style={{ backgroundColor: '#aaa' }} />
            </View>
          </View>
        </Modal>
      </View>
    );
  }
}

// --- Screens ---

function HomeScreen({ navigation }: ScreenProps) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Christoffel Menu</Text>
        <Text style={styles.welcome}>Welcome! Manage your chef menus easily.</Text>
      </View>

      <View style={styles.centerBox}>
        <CustomButton
          title="Go to Menu"
          onPress={() => navigation.navigate('MenuTabs')}
          style={{ width: '80%' }}
        />
      </View>

      <View style={styles.bottomNote}>
        <Text style={{ color: '#666' }}>Built from your project spec — Home is the landing screen.</Text>
      </View>
    </SafeAreaView>
  );
}

function AddMenuItemScreen({ navigation, addItem, menuItems }: ScreenProps) {
  const [name, setName] = useState<string>('');
  const [course, setCourse] = useState<string>(COURSES[0]);
  const [addOn, setAddOn] = useState<string>(ADDONS[0]);
  const [price, setPrice] = useState<string>('');

  function onAdd() {
    if (!name.trim() || !price.trim()) {
      Alert.alert('Validation', 'Please enter a dish name and price.');
      return;
    }
    const parsedPrice = parseFloat(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      Alert.alert('Validation', 'Please enter a valid price.');
      return;
    }

    const newItem: MenuItem = {
      id: Date.now().toString(),
      name: name.trim(),
      course,
      addOn: addOn === 'None' ? '' : addOn,
      price: parseFloat(parsedPrice.toFixed(2)), // Ensure price is a number and fixed to 2 decimals
    };

    addItem && addItem(newItem);

    // Reset form
    setName('');
    setPrice('');
    setAddOn(ADDONS[0]);
    setCourse(COURSES[0]);

    Alert.alert('Success', 'Menu item added.');
  }

  const renderItem: ListRenderItem<MenuItem> = ({ item }) => (
    <MenuCard item={item} onSelect={(it) => navigation.navigate('SelectedCourse', { item: it })} />
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.sectionTitle}>Add a Menu Item</Text>

        <Text style={styles.label}>Dish name</Text>
        <TextInput value={name} onChangeText={setName} placeholder="e.g. Grilled Chicken" style={styles.input} />

        <SimpleSelect label="Course" options={COURSES} value={course} onValueChange={setCourse} />

        <SimpleSelect label="Add-on" options={ADDONS} value={addOn} onValueChange={setAddOn} />

        <Text style={styles.label}>Price (ZAR)</Text>
        <TextInput
          value={price}
          onChangeText={setPrice}
          placeholder="e.g. 120.00"
          keyboardType="numeric"
          style={styles.input}
        />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
          <CustomButton title="Add" onPress={onAdd} style={{ flex: 1, marginRight: 8 }} />
          <CustomButton
            title="Clear"
            onPress={() => {
              setName('');
              setPrice('');
              setAddOn(ADDONS[0]);
              setCourse(COURSES[0]);
            }}
            style={{ flex: 1, marginLeft: 8, backgroundColor: '#aaa' }}
          />
        </View>

        <View style={{ height: 30 }} />

        <Text style={styles.sectionTitle}>Existing Menu (tap to select)</Text>
        <View style={{ height: 8 }} />
        {menuItems && menuItems.length > 0 ? (
          <FlatList
            data={menuItems}
            keyExtractor={(i) => i.id}
            renderItem={renderItem}
          />
        ) : (
          <Text style={{ color: '#666' }}>No menu items yet. Add some above.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SelectedCourseScreen({ navigation, route }: ScreenProps & RouteProps) {
  const item: MenuItem | undefined = route?.params?.item;

  if (!item)
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ padding: 16 }}>No item selected.</Text>
      </SafeAreaView>
    );

  function onConfirm() {
    navigation.navigate('Payment', { item });
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.sectionTitle}>{item.name}</Text>
        <View style={{ height: 12 }} />
        <Text style={styles.label}>Course</Text>
        <Text style={styles.valueText}>{item.course}</Text>
        <Text style={styles.label}>Add-on</Text>
        <Text style={styles.valueText}>{item.addOn || 'None'}</Text>
        <Text style={styles.label}>Price</Text>
        <Text style={styles.priceLarge}>R {item.price.toFixed(2)}</Text>

        <View style={{ height: 24 }} />
        <CustomButton title="Confirm Meal" onPress={onConfirm} />
        <View style={{ height: 12 }} />
        <CustomButton title="Cancel" onPress={() => navigation.goBack()} style={{ backgroundColor: '#aaa' }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function PaymentScreen({ navigation, route }: ScreenProps & RouteProps) {
  const item: MenuItem | undefined = route?.params?.item;
  const [bankName, setBankName] = useState<string>('');
  const [accountNumber, setAccountNumber] = useState<string>('');

  if (!item)
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ padding: 16 }}>Error: Missing item for payment.</Text>
      </SafeAreaView>
    );

  function onConfirmPayment() {
    if (!bankName.trim() || !accountNumber.trim()) {
      Alert.alert('Validation', 'Please fill payment details.');
      return;
    }
    Alert.alert('Payment confirmed', `Order for ${item!.name} placed. Total: R ${item!.price.toFixed(2)}`, [
      { text: 'OK', onPress: () => navigation.popToTop() },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.sectionTitle}>Payment for: {item.name}</Text>
        <Text style={{ marginTop: 8, color: '#666' }}>Total: R {item.price.toFixed(2)}</Text>

        <Text style={[styles.label, { marginTop: 16 }]}>Bank name</Text>
        <TextInput
          value={bankName}
          onChangeText={setBankName}
          placeholder="e.g. First National Bank"
          style={styles.input}
        />

        <Text style={styles.label}>Account number</Text>
        <TextInput
          value={accountNumber}
          onChangeText={setAccountNumber}
          placeholder="e.g. 123456789"
          keyboardType="numeric"
          style={styles.input}
        />

        <View style={{ height: 20 }} />
        <CustomButton title="Confirm payment" onPress={onConfirmPayment} />

        <View style={{ height: 12 }} />
        <CustomButton title="Cancel" onPress={() => navigation.goBack()} style={{ backgroundColor: '#aaa' }} />

        <View style={{ height: 40 }} />
        <CustomButton
          title="Back to Home"
          onPress={() => navigation.popToTop()}
          style={{ backgroundColor: '#eee' }}
          textStyle={{ color: '#333' }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

/** MenuTabsWrapper implements a local tab switcher and keeps menuItems state */
function MenuTabsWrapper({ navigation }: ScreenProps) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeTab, setActiveTab] = useState<'AddItem' | 'MenuList'>('AddItem');

  function addItem(item: MenuItem) {
    setMenuItems((prev) => [item, ...prev]);
  }

  const renderItem: ListRenderItem<MenuItem> = ({ item }) => (
    <MenuCard item={item} onSelect={(it) => navigation.navigate('SelectedCourse', { item: it })} />
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Tabs */}
      <View style={{ flexDirection: 'row', padding: 12, justifyContent: 'space-around' }}>
        <TouchableOpacity
          onPress={() => setActiveTab('AddItem')}
          style={[styles.tabButton, activeTab === 'AddItem' && styles.tabButtonActive]}
        >
          <Text style={activeTab === 'AddItem' ? styles.tabActiveText : styles.tabText}>Add Item</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('MenuList')}
          style={[styles.tabButton, activeTab === 'MenuList' && styles.tabButtonActive]}
        >
          <Text style={activeTab === 'MenuList' ? styles.tabActiveText : styles.tabText}>Menu List</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'AddItem' ? (
        <AddMenuItemScreen navigation={navigation} addItem={addItem} menuItems={menuItems} />
      ) : (
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ padding: 16, flex: 1 }}>
            <Text style={styles.sectionTitle}>Menu List</Text>
            <View style={{ height: 8 }} />
            {menuItems.length > 0 ? (
              <FlatList
                data={menuItems}
                keyExtractor={(i) => i.id}
                renderItem={renderItem}
              />
            ) : (
              <Text style={{ color: '#666' }}>No menu items yet. Add some in the Add Item tab.</Text>
            )}
          </View>
        </SafeAreaView>
      )}
    </SafeAreaView>
  );
}

// --- Simple custom navigation stack implementation ---

interface Route {
  name: ScreenName;
  params: {
    item?: MenuItem;
  };
}

function useSimpleStack(initialRoute: Route) {
  const [stack, setStack] = useState<Route[]>([initialRoute]);

  function navigate(name: ScreenName, params: { item?: MenuItem } = {}) {
    setStack((prev) => [...prev, { name, params }]);
  }
  function goBack() {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }
  function popToTop() {
    setStack((prev) => (prev.length ? [prev[0]] : prev));
  }

  const current = stack[stack.length - 1];

  return { stack, current, navigate, goBack, popToTop, setStack };
}

export default function App() {
  const { current, navigate, goBack, popToTop } = useSimpleStack({ name: 'Home', params: {} });

  // navigation object passed to screens
  const navigation: SimpleNavigation = {
    navigate,
    goBack,
    popToTop,
  };

  const route: RouteProps['route'] = { params: current.params };

  // map route names to components
  function renderScreen() {
    const name: ScreenName = current.name;
    if (name === 'Home') return <HomeScreen navigation={navigation} />;
    if (name === 'MenuTabs') return <MenuTabsWrapper navigation={navigation} />;
    if (name === 'SelectedCourse') return <SelectedCourseScreen navigation={navigation} route={route} />;
    if (name === 'Payment') return <PaymentScreen navigation={navigation} route={route} />;
    return (
      <SafeAreaView style={styles.container}>
        <Text>Unknown screen: {name}</Text>
      </SafeAreaView>
    );
  }

  return <View style={{ flex: 1 }}>{renderScreen()}</View>;
}

// --- Stylesheet (No changes needed, just converted to TS compatible constant) ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 20, alignItems: 'center', borderBottomWidth: 1, borderColor: '#eee' },
  logo: { fontSize: 22, fontWeight: '700', color: '#4A90E2' },
  welcome: { marginTop: 8, color: '#333', textAlign: 'center' },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bottomNote: { padding: 12, alignItems: 'center' },

  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#333' },
  label: { marginTop: 12, fontWeight: '600', color: '#444' },
  valueText: { marginTop: 6, fontSize: 16, color: '#222' },
  priceLarge: { marginTop: 6, fontSize: 26, fontWeight: '700', color: '#4A90E2' },

  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 8, marginTop: 6 },
  pickerWrapper: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginTop: 6, overflow: 'hidden' },

  button: { backgroundColor: '#4A90E2', padding: 14, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },

  card: { backgroundColor: '#fafafa', borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#eee' },
  cardContent: { flexDirection: 'row', alignItems: 'center' },
  thumbnailPlaceholder: { width: 64, height: 64, borderRadius: 8, backgroundColor: '#eee', marginRight: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardSubtitle: { fontSize: 13, color: '#666', marginTop: 4 },
  cardPrice: { marginTop: 8, fontWeight: '700', color: '#4A90E2' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 12, padding: 16, maxHeight: '80%' },
  optionRow: { paddingVertical: 12, borderBottomWidth: 1, borderColor: '#eee' },

  tabButton: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  tabButtonActive: { backgroundColor: '#e6f0ff' },
  tabText: { color: '#333' },
  tabActiveText: { color: '#2b6cb0', fontWeight: '700' },
});