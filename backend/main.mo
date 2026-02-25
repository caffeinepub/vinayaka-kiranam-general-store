import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";


// Use migration defined in migration.mo

actor {
  include MixinStorage();

  // Admin type!
  type Admin = {
    id : Nat;
    name : Text;
    email : Text;
    createdAt : Time.Time;
  };

  // Product type with stock quantity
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
  };

  type UserProfile = {
    name : Text;
    mobileNumber : Text;
    role : Text; // "customer" | "delivery_partner" | "admin"
    savedAddresses : [Text];
  };

  // ── DELIVERY PARTNER MODEL ─────────────────────────────────────────────────
  type DeliveryPartner = {
    id : Text;
    name : Text;
    mobileNumber : Text;
    available : Bool;
  };

  module OrderModule {
    public type OrderStatus = {
      #pending;
      #accepted;
      #pickedUp;
      #delivered;
      #outForDelivery;
    };

    public type Order = {
      id : Text;
      customerId : Principal;
      deliveryPartnerId : Text;
      totalAmount : Price;
      status : OrderStatus;
    };
  };

  type Price = {
    amount : Nat;
    currency : Text; // "INR"
  };

  // ── State ──────────────────────────────────────────────────────────────────

  // Authorization (initialize with current state, no need for migration)
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Persistent storage
  var productIdCounter = 1000000;
  let userProfiles = Map.empty<Principal, UserProfile>();
  let productsMap = Map.empty<Text, Product>();
  let deliveryPartners = Map.empty<Text, DeliveryPartner>();
  let orders = Map.empty<Text, OrderModule.Order>();
  let admins = Map.empty<Nat, Admin>();

  var deliveryPartnerIdCounter = 0;
  var nextOrderId = 1;
  var nextAdminId = 2; // Start from 2 for new admins

  // ── Admin Methods ──────────────────────────────────────────────────────────
  public query ({ caller }) func getAdmins() : async ?[Admin] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view admin accounts");
    };
    let adminsArray = admins.values().toArray();
    ?adminsArray;
  };

  public shared ({ caller }) func addAdmin(name : Text, email : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add new admins");
    };

    let newAdmin : Admin = {
      id = nextAdminId;
      name;
      email;
      createdAt = Time.now();
    };

    admins.add(nextAdminId, newAdmin);
    nextAdminId += 1;
  };

  public shared ({ caller }) func removeAdmin(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can remove admins");
    };
    admins.remove(id);
  };

  public shared ({ caller }) func isAdmin(email : Text) : async Bool {
    let iter = admins.values();
    for (admin in iter) {
      if (admin.email == email) {
        return true;
      };
    };
    false;
  };

  // ── Product Management Methods ─────────────────────────────────────────────
  public shared ({ caller }) func getAllProductsForManagement() : async [Product] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view product management section");
    };
    productsMap.values().toArray();
  };

  public shared ({ caller }) func updateProductStock(productId : Text, stockQuantity : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update product stock");
    };

    switch (productsMap.get(productId)) {
      case (null) {
        Runtime.trap("Product not found");
      };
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
        };
        productsMap.add(productId, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func toggleProductAvailability(productId : Text, available : Bool) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can toggle product availability");
    };

    switch (productsMap.get(productId)) {
      case (null) {
        Runtime.trap("Product not found");
      };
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
        };
        productsMap.add(productId, updatedProduct);
      };
    };
  };

  // ── User Profile Methods ──────────────────────────────────────────────────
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

  // ── Product Methods ───────────────────────────────────────────────────────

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

  // ── Delivery Partner Methods ──────────────────────────────────────────────
  public shared ({ caller }) func addDeliveryPartner(name : Text, mobileNumber : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add delivery partners");
    };
    let partner : DeliveryPartner = {
      id = deliveryPartnerIdCounter.toText();
      name;
      mobileNumber;
      available = true;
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

  // ── Order Methods ─────────────────────────────────────────────────────────
  public shared ({ caller }) func createOrder(deliveryPartnerId : Text, amount : Nat) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can place orders");
    };
    let order : OrderModule.Order = {
      id = nextOrderId.toText();
      customerId = caller;
      deliveryPartnerId;
      totalAmount = {
        amount;
        currency = "INR";
      };
      status = #pending;
    };
    orders.add(nextOrderId.toText(), order);
    nextOrderId += 1;
    order.id;
  };

  public query ({ caller }) func getOrder(orderId : Text) : async ?OrderModule.Order {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view orders");
    };
    switch (orders.get(orderId)) {
      case null { null };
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
    orders.values().toArray()
    |> _.filter(func(o : OrderModule.Order) : Bool { o.customerId == caller });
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

  // ── Pricing / Catalog Utility ─────────────────────────────────────────────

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
};
