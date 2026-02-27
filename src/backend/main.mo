import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Float "mo:core/Float";
import OrderModule "order";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  include MixinStorage();

  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type Product = {
    id : Text;
    name : Text;
    categories : [Text];
    priceAmount : Nat;
    priceCurrency : Text;
    imageUrl : Text;
    available : Bool;
    weight : Float;
    weightUnit : Text;
    stockQuantity : Nat;
    notes : Text;
  };

  type UserProfile = {
    name : Text;
    mobileNumber : Text;
    role : Text;
    savedAddresses : [Text];
  };

  type DeliveryPartner = {
    id : Text;
    name : Text;
    mobileNumber : Text;
    available : Bool;
    earnings : Nat;
  };

  type ProductMap = Map.Map<Text, Product>;
  type DeliveryPartnerMap = Map.Map<Text, DeliveryPartner>;

  func mapFromArray(array : [Product]) : Map.Map<Text, Product> {
    Map.fromIter(array.map<Product, (Text, Product)>(func(product) { (product.id, product) }).values());
  };

  var productIdCounter = 1000000;
  let userProfiles = Map.empty<Principal, UserProfile>();
  var productsMap = mapFromArray([
    // Fruits & Vegetables
    { id = "1"; name = "Apple"; categories = ["Fruits"]; priceAmount = 40; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?w=400"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 50; notes = "₹40/kg" },
    { id = "2"; name = "Tomato"; categories = ["Vegetables"]; priceAmount = 30; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1518976024611-38c7c09aef8b?w=400"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 60; notes = "₹30/kg" },
    { id = "3"; name = "Onion"; categories = ["Vegetables"]; priceAmount = 25; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1447078806655-40579c2520d6?w=400"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 80; notes = "₹25/kg" },
    { id = "4"; name = "Banana"; categories = ["Fruits"]; priceAmount = 20; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1464983953574-0892a716854b?w=400"; available = true; weight = 1.0; weightUnit = "Dozen"; stockQuantity = 30; notes = "₹20/dozen" },
    { id = "5"; name = "Potato"; categories = ["Vegetables"]; priceAmount = 20; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 100; notes = "₹20/kg" },
    { id = "6"; name = "Carrot"; categories = ["Vegetables"]; priceAmount = 35; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1505250469679-203ad9ced0cb?w=400"; available = true; weight = 0.5; weightUnit = "Kg"; stockQuantity = 40; notes = "₹35/500g" },
    { id = "7"; name = "Spinach/Palak"; categories = ["Vegetables"]; priceAmount = 15; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519183071298-a2962be56693?w=400"; available = true; weight = 0.25; weightUnit = "Kg"; stockQuantity = 30; notes = "₹15/250g" },
    { id = "8"; name = "Cucumber"; categories = ["Vegetables"]; priceAmount = 20; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1481931098730-318b6f776db0?w=400"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 40; notes = "₹20/kg" },

    // Dairy
    { id = "9"; name = "Milk Packet"; categories = ["Dairy"]; priceAmount = 25; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519864600265-abb23847ef61?w=400"; available = true; weight = 1.0; weightUnit = "Litre"; stockQuantity = 100; notes = "₹25/1L" },
    { id = "10"; name = "Curd/Dahi"; categories = ["Dairy"]; priceAmount = 30; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519861531883-7e9c3dfb5d2a?w=400"; available = true; weight = 0.5; weightUnit = "Kg"; stockQuantity = 50; notes = "₹30/500g" },
    { id = "11"; name = "Butter"; categories = ["Dairy"]; priceAmount = 55; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1452195100486-9cc805987862?w=400"; available = true; weight = 0.1; weightUnit = "Kg"; stockQuantity = 40; notes = "₹55/100g" },
    { id = "12"; name = "Paneer"; categories = ["Dairy"]; priceAmount = 80; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.2; weightUnit = "Kg"; stockQuantity = 25; notes = "₹80/200g" },

    // Snacks
    { id = "13"; name = "Potato Chips"; categories = ["Snacks"]; priceAmount = 20; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.1; weightUnit = "Kg"; stockQuantity = 60; notes = "₹20/100g" },
    { id = "14"; name = "Parle-G Biscuits"; categories = ["Snacks"]; priceAmount = 10; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.1; weightUnit = "Kg"; stockQuantity = 100; notes = "₹10/100g" },
    { id = "15"; name = "Namkeen Mix"; categories = ["Snacks"]; priceAmount = 30; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.2; weightUnit = "Kg"; stockQuantity = 50; notes = "₹30/200g" },
    { id = "16"; name = "Kurkure"; categories = ["Snacks"]; priceAmount = 20; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.09; weightUnit = "Kg"; stockQuantity = 70; notes = "₹20/90g" },

    // Beverages
    { id = "17"; name = "Soft Drink/Cola"; categories = ["Beverages"]; priceAmount = 50; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519864600265-abb23847ef61?w=400"; available = true; weight = 1.0; weightUnit = "Litre"; stockQuantity = 80; notes = "₹50/1L" },
    { id = "18"; name = "Tea Powder"; categories = ["Beverages"]; priceAmount = 60; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.25; weightUnit = "Kg"; stockQuantity = 60; notes = "₹60/250g" },
    { id = "19"; name = "Coffee Powder"; categories = ["Beverages"]; priceAmount = 80; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.1; weightUnit = "Kg"; stockQuantity = 40; notes = "₹80/100g" },
    { id = "20"; name = "Mineral Water"; categories = ["Beverages"]; priceAmount = 20; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 1.0; weightUnit = "Litre"; stockQuantity = 120; notes = "₹20/1L" },
    { id = "21"; name = "Fruit Juice"; categories = ["Beverages"]; priceAmount = 45; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519864600265-abb23847ef61?w=400"; available = true; weight = 0.2; weightUnit = "Litre"; stockQuantity = 50; notes = "₹45/200ml" },

    // Groceries
    { id = "22"; name = "Basmati Rice"; categories = ["Groceries"]; priceAmount = 200; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 5.0; weightUnit = "Kg"; stockQuantity = 20; notes = "₹200/5kg" },
    { id = "23"; name = "Wheat Flour/Atta"; categories = ["Groceries"]; priceAmount = 55; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 35; notes = "₹55/1kg" },
    { id = "24"; name = "Toor Dal"; categories = ["Groceries"]; priceAmount = 90; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 30; notes = "₹90/1kg" },
    { id = "25"; name = "Mustard Oil"; categories = ["Groceries"]; priceAmount = 120; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 1.0; weightUnit = "Litre"; stockQuantity = 25; notes = "₹120/1L" },
    { id = "26"; name = "Sugar"; categories = ["Groceries"]; priceAmount = 45; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 50; notes = "₹45/1kg" },
    { id = "27"; name = "Salt/Tata Namak"; categories = ["Groceries"]; priceAmount = 20; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 70; notes = "₹20/1kg" },
    { id = "28"; name = "Turmeric Powder"; categories = ["Groceries"]; priceAmount = 35; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.1; weightUnit = "Kg"; stockQuantity = 60; notes = "₹35/100g" },
    { id = "29"; name = "Red Chilli Powder"; categories = ["Groceries"]; priceAmount = 40; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.1; weightUnit = "Kg"; stockQuantity = 55; notes = "₹40/100g" },
    { id = "30"; name = "Garam Masala"; categories = ["Groceries"]; priceAmount = 50; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.1; weightUnit = "Kg"; stockQuantity = 45; notes = "₹50/100g" },
    { id = "31"; name = "Coconut Oil"; categories = ["Groceries"]; priceAmount = 110; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.5; weightUnit = "Litre"; stockQuantity = 30; notes = "₹110/500ml" },

    // Household
    { id = "32"; name = "Dishwashing Liquid"; categories = ["Household"]; priceAmount = 80; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 1.0; weightUnit = "Litre"; stockQuantity = 30; notes = "₹80/1L" },
    { id = "33"; name = "Surf Excel Detergent"; categories = ["Household"]; priceAmount = 90; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.5; weightUnit = "Kg"; stockQuantity = 40; notes = "₹90/500g" },
    { id = "34"; name = "Phenyl Floor Cleaner"; categories = ["Household"]; priceAmount = 55; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519864600265-abb23847ef61?w=400"; available = true; weight = 1.0; weightUnit = "Litre"; stockQuantity = 25; notes = "₹55/1L" },
    { id = "35"; name = "Agarbatti"; categories = ["Household"]; priceAmount = 20; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519861531883-7e9c3dfb5d2a?w=400"; available = true; weight = 1.0; weightUnit = "Pack"; stockQuantity = 80; notes = "₹20/pack" },
    { id = "36"; name = "Matchbox"; categories = ["Household"]; priceAmount = 5; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"; available = true; weight = 0.1; weightUnit = "Pack"; stockQuantity = 100; notes = "₹5/pack" },

    // Personal Care
    { id = "37"; name = "Toothpaste"; categories = ["Personal Care"]; priceAmount = 50; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519861531883-7e9c3dfb5d2a?w=400"; available = true; weight = 0.1; weightUnit = "Kg"; stockQuantity = 70; notes = "₹50/100g" },
    { id = "38"; name = "Soap Bar"; categories = ["Personal Care"]; priceAmount = 30; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519861531883-7e9c3dfb5d2a?w=400"; available = true; weight = 0.1; weightUnit = "Kg"; stockQuantity = 80; notes = "₹30/100g" },
    { id = "39"; name = "Shampoo"; categories = ["Personal Care"]; priceAmount = 100; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519861531883-7e9c3dfb5d2a?w=400"; available = true; weight = 0.2; weightUnit = "Litre"; stockQuantity = 40; notes = "₹100/200ml" },
    { id = "40"; name = "Coconut Hair Oil"; categories = ["Personal Care"]; priceAmount = 75; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519861531883-7e9c3dfb5d2a?w=400"; available = true; weight = 0.1; weightUnit = "Litre"; stockQuantity = 35; notes = "₹75/100ml" },

    // Bakery
    { id = "41"; name = "Bread Loaf"; categories = ["Bakery"]; priceAmount = 35; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519864600265-abb23847ef61?w=400"; available = true; weight = 0.4; weightUnit = "Kg"; stockQuantity = 25; notes = "₹35/400g" },
    { id = "42"; name = "Eggs"; categories = ["Bakery"]; priceAmount = 90; priceCurrency = "INR"; imageUrl = "https://images.unsplash.com/photo-1519864600265-abb23847ef61?w=400"; available = true; weight = 1.0; weightUnit = "Dozen"; stockQuantity = 20; notes = "₹90/dozen" }
  ]);
  let deliveryPartners = Map.empty<Text, DeliveryPartner>();
  let orders = Map.empty<Text, OrderModule.Order>();
  let customerOrderIndices = Map.empty<Principal, [Text]>();

  var deliveryPartnerIdCounter = 0;
  var nextOrderId = 1;

  // Product management functions
  public query ({ caller }) func getAllProductsForManagement() : async [Product] {
    productsMap.values().toArray();
  };

  public shared ({ caller }) func updateProductStock(productId : Text, stockQuantity : Nat) : async () {
    switch (productsMap.get(productId)) {
      case (null) {};
      case (?product) {
        let updatedProduct = {
          id = product.id;
          name = product.name;
          categories = product.categories;
          priceAmount = product.priceAmount;
          priceCurrency = product.priceCurrency;
          imageUrl = product.imageUrl;
          available = product.available;
          weight = product.weight;
          weightUnit = product.weightUnit;
          stockQuantity;
          notes = product.notes;
        };
        productsMap.add(productId, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func toggleProductAvailability(productId : Text, available : Bool) : async () {
    switch (productsMap.get(productId)) {
      case (null) {};
      case (?product) {
        let updatedProduct = {
          id = product.id;
          name = product.name;
          categories = product.categories;
          priceAmount = product.priceAmount;
          priceCurrency = product.priceCurrency;
          imageUrl = product.imageUrl;
          available;
          weight = product.weight;
          weightUnit = product.weightUnit;
          stockQuantity = product.stockQuantity;
          notes = product.notes;
        };
        productsMap.add(productId, updatedProduct);
      };
    };
  };

  // User profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func addNewProduct(
    name : Text,
    categories : [Text],
    priceAmount : Nat,
    priceCurrency : Text,
    imageURL : Text,
    available : Bool,
    weight : Float,
    weightUnit : Text,
    stockQuantity : Nat,
    notes : Text,
  ) : async Text {
    let product : Product = {
      id = productIdCounter.toText();
      name;
      categories;
      priceAmount;
      priceCurrency;
      imageUrl = imageURL;
      available;
      weight;
      weightUnit;
      stockQuantity;
      notes;
    };

    productsMap.add(productIdCounter.toText(), product);
    productIdCounter += 1;
    product.id;
  };

  public shared ({ caller }) func updateProduct(
    id : Text,
    name : Text,
    categories : [Text],
    priceAmount : Nat,
    priceCurrency : Text,
    imageURL : Text,
    available : Bool,
    weight : Float,
    weightUnit : Text,
    stockQuantity : Nat,
    notes : Text,
  ) : async () {
    switch (productsMap.get(id)) {
      case null {};
      case (?_existing) {
        let updated : Product = {
          id;
          name;
          categories;
          priceAmount;
          priceCurrency;
          imageUrl = imageURL;
          available;
          weight;
          weightUnit;
          stockQuantity;
          notes;
        };
        productsMap.add(id, updated);
      };
    };
  };

  // Public read access for products
  public query func getProducts() : async [Product] {
    productsMap.values().toArray();
  };

  public query func getProduct(id : Text) : async ?Product {
    productsMap.get(id);
  };

  public shared ({ caller }) func deleteProduct(id : Text) : async () {
    switch (productsMap.get(id)) {
      case (null) {};
      case (?_) {
        productsMap.remove(id);
      };
    };
  };

  // Delivery partner management
  public shared ({ caller }) func addDeliveryPartner(name : Text, mobileNumber : Text) : async Text {
    let partner : DeliveryPartner = {
      id = deliveryPartnerIdCounter.toText();
      name;
      mobileNumber;
      available = true;
      earnings = 0;
    };
    deliveryPartners.add(deliveryPartnerIdCounter.toText(), partner);
    deliveryPartnerIdCounter += 1;
    partner.id;
  };

  public shared ({ caller }) func setDeliveryPartnerAvailability(id : Text, available : Bool) : async () {
    switch (deliveryPartners.get(id)) {
      case null {};
      case (?partner) {
        let updated : DeliveryPartner = {
          id = partner.id;
          name = partner.name;
          mobileNumber = partner.mobileNumber;
          available;
          earnings = partner.earnings;
        };
        deliveryPartners.add(id, updated);
      };
    };
  };

  public query func getDeliveryPartners() : async [DeliveryPartner] {
    deliveryPartners.values().toArray();
  };

  // Order placement
  public query ({ caller }) func getMyOrders() : async [OrderModule.Order] {
    switch (customerOrderIndices.get(caller)) {
      case (null) { [] };
      case (?orderIds) {
        orderIds.map(
          func(orderId) {
            switch (orders.get(orderId)) {
              case (null) { Runtime.trap("Product not found") };
              case (?order) { order };
            };
          }
        );
      };
    };
  };

  public query ({ caller }) func getAllOrders() : async [OrderModule.Order] {
    orders.values().toArray();
  };

  public query ({ caller }) func getCustomerOrderHistory() : async [OrderModule.Order] {
    switch (customerOrderIndices.get(caller)) {
      case (null) { [] };
      case (?orderIds) {
        orderIds.map(
          func(orderId : Text) : OrderModule.Order {
            switch (orders.get(orderId)) {
              case (null) { Runtime.trap("Product not found") };
              case (?order) { order };
            };
          }
        );
      };
    };
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Text, status : OrderModule.OrderStatus) : async () {
    switch (orders.get(orderId)) {
      case null {};
      case (?order) {
        let updated : OrderModule.Order = {
          id = order.id;
          customerId = order.customerId;
          deliveryPartnerId = order.deliveryPartnerId;
          totalAmount = order.totalAmount;
          status;
        };
        orders.add(orderId, updated);
      };
    };
  };

  public shared ({ caller }) func updateDeliveryStatus(orderId : Text, newStatus : OrderModule.OrderStatus) : async () {
    switch (orders.get(orderId)) {
      case (null) {};
      case (?order) {
        let updatedOrder : OrderModule.Order = {
          id = order.id;
          customerId = order.customerId;
          deliveryPartnerId = order.deliveryPartnerId;
          totalAmount = order.totalAmount;
          status = newStatus;
        };
        orders.add(orderId, updatedOrder);

        switch (newStatus) {
          case (#delivered) {
            switch (deliveryPartners.get(order.deliveryPartnerId)) {
              case (?partner) {
                let updatedPartner : DeliveryPartner = {
                  id = partner.id;
                  name = partner.name;
                  mobileNumber = partner.mobileNumber;
                  available = partner.available;
                  earnings = partner.earnings + order.totalAmount.amount;
                };
                deliveryPartners.add(partner.id, updatedPartner);
              };
              case (null) { () };
            };
          };
          case (_) { () };
        };
      };
    };
  };

  public query ({ caller }) func getOrderStatus(orderId : Text) : async ?OrderModule.OrderStatus {
    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        ?order.status;
      };
    };
  };

  public query func getAvailableProducts() : async [Product] {
    productsMap.values().toArray().filter(func(p : Product) : Bool { p.available });
  };

  public shared ({ caller }) func placeOrder(deliveryPartnerId : Text, amount : Nat) : async Text {
    let order : OrderModule.Order = {
      id = nextOrderId.toText();
      customerId = caller;
      deliveryPartnerId;
      totalAmount = { amount; currency = "INR" };
      status = #pending;
    };
    orders.add(nextOrderId.toText(), order);

    let currentOrders = switch (customerOrderIndices.get(caller)) {
      case (null) { [] };
      case (?existing) { existing };
    };
    let updatedOrders = currentOrders.concat([nextOrderId.toText()]);
    customerOrderIndices.add(caller, updatedOrders);

    nextOrderId += 1;
    order.id;
  };

  public shared ({ caller }) func createOrder(deliveryPartnerId : Text, amount : Nat) : async Text {
    let order : OrderModule.Order = {
      id = nextOrderId.toText();
      customerId = caller;
      deliveryPartnerId;
      totalAmount = { amount; currency = "INR" };
      status = #pending;
    };
    orders.add(nextOrderId.toText(), order);

    let currentOrders = switch (customerOrderIndices.get(caller)) {
      case (null) { [] };
      case (?existing) { existing };
    };
    let updatedOrders = currentOrders.concat([nextOrderId.toText()]);
    customerOrderIndices.add(caller, updatedOrders);

    nextOrderId += 1;
    order.id;
  };

  public query func getOrdersForDeliveryPartner(deliveryPartnerId : Text) : async [OrderModule.Order] {
    orders.values().toArray().filter(
      func(o : OrderModule.Order) : Bool {
        o.deliveryPartnerId == deliveryPartnerId and (o.status == #pending or o.status == #accepted)
      }
    );
  };

  public query func getEarningsForDeliveryPartner(deliveryPartnerId : Text) : async Nat {
    switch (deliveryPartners.get(deliveryPartnerId)) {
      case (?partner) { partner.earnings };
      case (null) { 0 };
    };
  };

  public query func getProductsByCategory(category : Text) : async [Product] {
    productsMap.values().toArray().filter(
      func(p : Product) : Bool {
        var foundMatch = false;
        for (cat in p.categories.values()) {
          if (Text.equal(cat, category)) {
            foundMatch := true;
          };
        };
        foundMatch;
      }
    );
  };

  public query func getPriceFilterRange() : async (Nat, Nat) {
    var minPrice = 0;
    var maxPrice = 0;

    var foundFirst = false;
    for (product in productsMap.values()) {
      if (not foundFirst) {
        minPrice := product.priceAmount;
        maxPrice := product.priceAmount;
        foundFirst := true;
      } else {
        if (product.priceAmount < minPrice) {
          minPrice := product.priceAmount;
        };
        if (product.priceAmount > maxPrice) {
          maxPrice := product.priceAmount;
        };
      };
    };
    (minPrice, maxPrice);
  };

  public query ({ caller }) func getOrder(orderId : Text) : async ?OrderModule.Order {
    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) { ?order };
    };
  };
};
