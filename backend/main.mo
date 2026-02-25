import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Char "mo:core/Char";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import VarArray "mo:core/VarArray";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Float "mo:core/Float";
import Principal "mo:core/Principal";
import List "mo:core/List";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  include MixinStorage();

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  type Price = {
    amount : Nat;
    currency : Text; // "INR"
  };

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
  };

  type UserProfile = {
    name : Text;
    mobileNumber : Text;
    role : Text; // "customer" | "delivery_partner" | "admin"
    savedAddresses : [Text];
  };

  module Product {
    public func compareByPrice(productA : Product, productB : Product) : Order.Order {
      if (productA.priceAmount < productB.priceAmount) {
        #less;
      } else if (productA.priceAmount > productB.priceAmount) {
        #greater;
      } else {
        #equal;
      };
    };
  };

  module ProductCatalog {
    public type ProductCatalogState = {
      productMap : Map.Map<Text, Product>;
      idCounter : Nat;
    };

    public func getPriceFilterRange(catalog : ProductCatalogState) : (Nat, Nat) {
      let products = catalog.productMap.values().toArray();

      if (products.size() == 0) {
        return (0, 0);
      };
      var minPrice = products[0].priceAmount;
      var maxPrice = products[0].priceAmount;

      for (i in products.keys()) {
        let price = products[i.toNat()];
        if (price.priceAmount < minPrice) {
          minPrice := price.priceAmount;
        };
        if (price.priceAmount > maxPrice) {
          maxPrice := price.priceAmount;
        };
      };

      (minPrice, maxPrice);
    };

    public func createProductCatalogState() : ProductCatalogState {
      {
        productMap = Map.empty<Text, Product>();
        idCounter = 0;
      };
    };
  };

  // Delivery partner model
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

  // State
  let userProfiles = Map.empty<Principal, UserProfile>();

  let productsMap = Map.empty<Text, Product>();
  var productIdCounter = 0;

  let deliveryPartners = Map.empty<Text, DeliveryPartner>();
  var deliveryPartnerIdCounter = 0;
  let orders = Map.empty<Text, OrderModule.Order>();

  var nextOrderId = 1;

  // ── User Profile Methods ──────────────────────────────────────────────────

  /// Get the calling user's own profile. Requires at least #user role.
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view their profile");
    };
    userProfiles.get(caller);
  };

  /// Get another user's profile. Admins can view any profile; users can only view their own.
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  /// Save or update the calling user's profile. Requires at least #user role.
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can save their profile");
    };
    userProfiles.add(caller, profile);
  };

  // ── Product Methods ───────────────────────────────────────────────────────

  /// Add a new product to the catalog. Admin only.
  public shared ({ caller }) func addNewProduct(
    name : Text,
    categories : [Text],
    priceAmount : Nat,
    priceCurrency : Text,
    imageURL : Text,
    available : Bool,
    weight : Float,
    weightUnit : Text,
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
    };
    productsMap.add(productIdCounter.toText(), product);
    productIdCounter += 1;
    product.id;
  };

  /// Update an existing product. Admin only.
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
        };
        productsMap.add(id, updated);
      };
    };
  };

  /// Delete a product from the catalog. Admin only.
  public shared ({ caller }) func deleteProduct(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    productsMap.remove(id);
  };

  /// Browse the product catalog. Public — no authentication required.
  public query func getProducts() : async [Product] {
    productsMap.values().toArray();
  };

  /// Get a single product by ID. Public — no authentication required.
  public query func getProduct(id : Text) : async ?Product {
    productsMap.get(id);
  };

  // ── Delivery Partner Methods ──────────────────────────────────────────────

  /// Add a delivery partner. Admin only.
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

  /// Toggle a delivery partner's availability. Admin only.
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

  /// List all delivery partners. Admin only.
  public query ({ caller }) func getDeliveryPartners() : async [DeliveryPartner] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view delivery partners");
    };
    deliveryPartners.values().toArray();
  };

  // ── Order Methods ─────────────────────────────────────────────────────────

  /// Create a new order. Requires a logged-in user (#user role).
  /// The customerId is derived from the caller's principal to prevent spoofing.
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

  /// Get a specific order. Users can only view their own orders; admins can view any.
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

  /// Get all orders for the calling user. Requires #user role.
  public query ({ caller }) func getMyOrders() : async [OrderModule.Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view their orders");
    };
    orders.values().toArray()
    |> _.filter(func(o : OrderModule.Order) : Bool { o.customerId == caller });
  };

  /// Get all orders. Admin only.
  public query ({ caller }) func getAllOrders() : async [OrderModule.Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray();
  };

  /// Update an order's status. Admin only.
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

  /// Get the min/max price range across all products. Public — no authentication required.
  public query func getPriceFilterRange() : async (Nat, Nat) {
    ProductCatalog.getPriceFilterRange({
      productMap = productsMap;
      idCounter = productIdCounter;
    });
  };
};
