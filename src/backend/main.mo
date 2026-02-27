import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Float "mo:core/Float";
import OrderModule "order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  include MixinStorage();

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

  func mapFromArray(array : [Product]) : Map.Map<Text, Product> {
    Map.fromIter(array.map<Product, (Text, Product)>(func(product) { (product.id, product) }).values());
  };

  // ── State ──────────────────────────────────────────────────────────────

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var productIdCounter = 1000000;
  let userProfiles = Map.empty<Principal, UserProfile>();
  var productsMap = mapFromArray([
    // Fruits & Vegetables
    { id = "1"; name = "Apple"; categories = ["fruits-vegetables"]; priceAmount = 40; priceCurrency = "INR"; imageUrl = "https://example.com/images/apple.jpg"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 50; notes = "Fresh apples" },
    { id = "2"; name = "Tomato"; categories = ["fruits-vegetables"]; priceAmount = 30; priceCurrency = "INR"; imageUrl = "https://example.com/images/tomato.jpg"; available = true; weight = 1.0; weightUnit = "Kg"; stockQuantity = 40; notes = "" },
    // Dairy Products
    { id = "3"; name = "Milk Packet"; categories = ["dairy"]; priceAmount = 25; priceCurrency = "INR"; imageUrl = "https://example.com/images/milk.jpg"; available = true; weight = 1.0; weightUnit = "Litre"; stockQuantity = 100; notes = "" },
    // Snacks
    { id = "4"; name = "Potato Chips"; categories = ["snacks"]; priceAmount = 20; priceCurrency = "INR"; imageUrl = "https://example.com/images/chips.jpg"; available = true; weight = 0.2; weightUnit = "Kg"; stockQuantity = 60; notes = "" },
    // Beverages
    { id = "5"; name = "Soft Drink"; categories = ["beverages"]; priceAmount = 50; priceCurrency = "INR"; imageUrl = "https://example.com/images/softdrink.jpg"; available = true; weight = 1.0; weightUnit = "Litre"; stockQuantity = 80; notes = "" },
    // Cleaning Essentials
    { id = "6"; name = "Dishwashing Liquid"; categories = ["cleaning"]; priceAmount = 80; priceCurrency = "INR"; imageUrl = "https://example.com/images/dishwashing.jpg"; available = true; weight = 1.0; weightUnit = "Litre"; stockQuantity = 30; notes = "" },
    // Kitchen Essentials
    { id = "7"; name = "Rice Bag"; categories = ["kitchen"]; priceAmount = 200; priceCurrency = "INR"; imageUrl = "https://example.com/images/rice.jpg"; available = true; weight = 5.0; weightUnit = "Kg"; stockQuantity = 20; notes = "" },
    // Toiletries
    { id = "8"; name = "Toothpaste"; categories = ["toiletries"]; priceAmount = 50; priceCurrency = "INR"; imageUrl = "https://example.com/images/toothpaste.jpg"; available = true; weight = 0.1; weightUnit = "Kg"; stockQuantity = 70; notes = "" },
    // Personal Care
    { id = "9"; name = "Shampoo Pack"; categories = ["personalcare"]; priceAmount = 100; priceCurrency = "INR"; imageUrl = "https://example.com/images/shampoo.jpg"; available = true; weight = 0.2; weightUnit = "Litre"; stockQuantity = 40; notes = "" },
  ]);
  let deliveryPartners = Map.empty<Text, DeliveryPartner>();
  let orders = Map.empty<Text, OrderModule.Order>();
  let customerOrderIndices = Map.empty<Principal, [Text]>();

  var deliveryPartnerIdCounter = 0;
  var nextOrderId = 1;

  // ── Product Management Methods ───────────────────────────────────────

  public shared ({ caller }) func getAllProductsForManagement() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can access product management");
    };
    productsMap.values().toArray();
  };

  public shared ({ caller }) func updateProductStock(productId : Text, stockQuantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update product stock");
    };
    switch (productsMap.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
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
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can toggle product availability");
    };
    switch (productsMap.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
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

  // ── User Profile Methods ─────────────────────────────────────────────
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view their profile");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can save their profile");
    };
    userProfiles.add(caller, profile);
  };

  // ── Product Methods ─────────────────────────────────────────────────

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
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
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
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    switch (productsMap.get(id)) {
      case null { Runtime.trap("Product not found") };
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

  public shared ({ caller }) func deleteProduct(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    productsMap.remove(id);
  };

  public query func getProducts() : async [Product] {
    productsMap.values().toArray();
  };

  public query func getProduct(id : Text) : async ?Product {
    productsMap.get(id);
  };

  // ── Delivery Partner Methods ────────────────────────────────────────

  public shared ({ caller }) func addDeliveryPartner(name : Text, mobileNumber : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add delivery partners");
    };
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
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update delivery partner availability");
    };
    switch (deliveryPartners.get(id)) {
      case null { Runtime.trap("Delivery partner not found") };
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

  public query ({ caller }) func getDeliveryPartners() : async [DeliveryPartner] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view delivery partners");
    };
    deliveryPartners.values().toArray();
  };

  // ── Order Methods ─────────────────────────────────────────────────

  public shared ({ caller }) func createOrder(deliveryPartnerId : Text, amount : Nat) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can create orders");
    };

    if (amount == 0) {
      Runtime.trap("Error: Order amount cannot be zero");
    };

    switch (deliveryPartners.get(deliveryPartnerId)) {
      case (null) { Runtime.trap("Error: Invalid delivery partner selected") };
      case (?_) {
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
    };
  };

  public query ({ caller }) func getOrder(orderId : Text) : async ?OrderModule.Order {
    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        if (order.customerId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        ?order;
      };
    };
  };

  public query ({ caller }) func getMyOrders() : async [OrderModule.Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view their orders");
    };

    switch (customerOrderIndices.get(caller)) {
      case (null) { Runtime.trap("No orders found for the caller") };
      case (?orderIds) {
        orderIds.map(
          func(orderId) {
            switch (orders.get(orderId)) {
              case (null) { Runtime.trap("Order not found: " # orderId) };
              case (?order) { order };
            };
          }
        );
      };
    };
  };

  public query ({ caller }) func getAllOrders() : async [OrderModule.Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray();
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Text, status : OrderModule.OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (orders.get(orderId)) {
      case null { Runtime.trap("Order not found") };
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

  // ── Delivery Partner Order Management ──────────────────────────────

  public query ({ caller }) func getOrdersForDeliveryPartner(deliveryPartnerId : Text) : async [OrderModule.Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view orders for a delivery partner");
    };
    orders.values().toArray().filter(
      func(o : OrderModule.Order) : Bool {
        o.deliveryPartnerId == deliveryPartnerId and (o.status == #pending or o.status == #accepted)
      }
    );
  };

  public shared ({ caller }) func updateDeliveryStatus(orderId : Text, newStatus : OrderModule.OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update delivery status");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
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

  public query ({ caller }) func getEarningsForDeliveryPartner(deliveryPartnerId : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view delivery partner earnings");
    };
    switch (deliveryPartners.get(deliveryPartnerId)) {
      case (?partner) { partner.earnings };
      case (null) { Runtime.trap("Delivery partner not found") };
    };
  };

  // ── Pricing / Catalog Utility ──────────────────────────────────────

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

  // ── Customer-specific Methods ──────────────────────────────────────

  public query func getAvailableProducts() : async [Product] {
    productsMap.values().toArray().filter(func(p : Product) : Bool { p.available });
  };

  public shared ({ caller }) func placeOrder(deliveryPartnerId : Text, amount : Nat) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can place orders");
    };

    if (amount == 0) {
      Runtime.trap("Error: Order amount cannot be zero");
    };

    switch (deliveryPartners.get(deliveryPartnerId)) {
      case (null) { Runtime.trap("Error: Invalid delivery partner selected") };
      case (?_) {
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
    };
  };

  public query ({ caller }) func getCustomerOrderHistory() : async [OrderModule.Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view their order history");
    };

    switch (customerOrderIndices.get(caller)) {
      case (null) { [] };
      case (?orderIds) {
        orderIds.map(
          func(orderId : Text) : OrderModule.Order {
            switch (orders.get(orderId)) {
              case (null) { Runtime.trap("Order not found: " # orderId) };
              case (?order) { order };
            };
          }
        );
      };
    };
  };

  public query ({ caller }) func getOrderStatus(orderId : Text) : async ?OrderModule.OrderStatus {
    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        if (order.customerId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        ?order.status;
      };
    };
  };

  // ── Category-specific Methods ──────────────────────────────────────

  // Category Specific Product Listing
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
};
