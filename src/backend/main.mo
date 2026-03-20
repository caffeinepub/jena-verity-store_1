import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  public type Product = {
    id : Text;
    name : Text;
    category : Text;
    price : Float;
    quantity : Nat;
    inStock : Bool;
    photoId : ?Text;
  };

  public type Sale = {
    id : Text;
    productId : Text;
    productName : Text;
    quantitySold : Nat;
    unitPrice : Float;
    totalAmount : Float;
    onlinePayment : Bool;
    timestamp : Time.Time;
  };

  public type DailyStats = {
    date : Text;
    totalEarnings : Float;
    totalSales : Nat;
  };

  public type MonthlyStats = {
    month : Text;
    totalEarnings : Float;
    totalSales : Nat;
  };

  public type YearlyStats = {
    year : Text;
    totalEarnings : Float;
    totalSales : Nat;
  };

  public type PaymentBreakdown = {
    totalOnlineAmount : Float;
    totalOfflineAmount : Float;
  };

  public type UserProfile = {
    name : Text;
  };

  let products = Map.empty<Text, Product>();
  let sales = Map.empty<Text, Sale>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  module Product {
    public func compare(p1 : Product, p2 : Product) : Order.Order {
      Text.compare(p1.name, p2.name);
    };
  };

  module Sale {
    public func compare(s1 : Sale, s2 : Sale) : Order.Order {
      Text.compare(s1.id, s2.id);
    };
  };

  // Helper function for admin authorization
  private func assertAdmin(caller : Principal) {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admin can perform this action");
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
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
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Product Management - Public view, Admin-only modifications
  public query ({ caller }) func getProduct(id : Text) : async Product {
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public shared ({ caller }) func addProduct(id : Text, name : Text, category : Text, price : Float, quantity : Nat, photoId : ?Text) : async () {
    assertAdmin(caller);

    let product : Product = {
      id;
      name;
      category;
      price;
      quantity;
      inStock = quantity > 0;
      photoId;
    };

    products.add(id, product);
  };

  public shared ({ caller }) func updateProduct(id : Text, name : Text, category : Text, price : Float, quantity : Nat, photoId : ?Text) : async () {
    assertAdmin(caller);

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (_) {
        let product : Product = {
          id;
          name;
          category;
          price;
          quantity;
          inStock = quantity > 0;
          photoId;
        };
        products.add(id, product);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : Text) : async () {
    assertAdmin(caller);
    products.remove(id);
  };

  // Sales Management - Admin-only
  public query ({ caller }) func getAllSales() : async [Sale] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admin can view sales data");
    };
    sales.values().toArray().sort();
  };

  public shared ({ caller }) func recordSale(
    id : Text,
    productId : Text,
    productName : Text,
    quantitySold : Nat,
    unitPrice : Float,
    totalAmount : Float,
    onlinePayment : Bool,
  ) : async () {
    assertAdmin(caller);

    let sale : Sale = {
      id;
      productId;
      productName;
      quantitySold;
      unitPrice;
      totalAmount;
      onlinePayment;
      timestamp = Time.now();
    };

    sales.add(id, sale);

    switch (products.get(productId)) {
      case (null) {};
      case (?product) {
        let newQuantity = if (product.quantity >= quantitySold) {
          product.quantity - quantitySold;
        } else { 0 };
        let updatedProduct : Product = {
          product with quantity = newQuantity;
          inStock = newQuantity > 0;
        };
        products.add(productId, updatedProduct);
      };
    };
  };

  // Analytics - Admin-only
  public query ({ caller }) func getDailyStats(year : Nat, month : Nat, day : Nat) : async DailyStats {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admin can view analytics");
    };

    var totalEarnings : Float = 0.0;
    var totalSalesCount : Nat = 0;

    let targetDate = Nat.toText(year).concat("-").concat(Nat.toText(month)).concat("-").concat(Nat.toText(day));

    for (sale in sales.values()) {
      let saleDate = timestampToDate(sale.timestamp);
      if (saleDate == targetDate) {
        totalEarnings += sale.totalAmount;
        totalSalesCount += 1;
      };
    };

    {
      date = targetDate;
      totalEarnings;
      totalSales = totalSalesCount;
    };
  };

  public query ({ caller }) func getMonthlyStats(year : Nat, month : Nat) : async MonthlyStats {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admin can view analytics");
    };

    var totalEarnings : Float = 0.0;
    var totalSalesCount : Nat = 0;

    let targetMonth = Nat.toText(year).concat("-").concat(Nat.toText(month));

    for (sale in sales.values()) {
      let saleMonth = timestampToMonth(sale.timestamp);
      if (saleMonth == targetMonth) {
        totalEarnings += sale.totalAmount;
        totalSalesCount += 1;
      };
    };

    {
      month = targetMonth;
      totalEarnings;
      totalSales = totalSalesCount;
    };
  };

  public query ({ caller }) func getYearlyStats(year : Nat) : async YearlyStats {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admin can view analytics");
    };

    var totalEarnings : Float = 0.0;
    var totalSalesCount : Nat = 0;

    let targetYear = Nat.toText(year);

    for (sale in sales.values()) {
      let saleYear = timestampToYear(sale.timestamp);
      if (saleYear == targetYear) {
        totalEarnings += sale.totalAmount;
        totalSalesCount += 1;
      };
    };

    {
      year = targetYear;
      totalEarnings;
      totalSales = totalSalesCount;
    };
  };

  public query ({ caller }) func getPaymentBreakdown() : async PaymentBreakdown {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admin can view analytics");
    };

    var totalOnlineAmount : Float = 0.0;
    var totalOfflineAmount : Float = 0.0;

    for (sale in sales.values()) {
      if (sale.onlinePayment) {
        totalOnlineAmount += sale.totalAmount;
      } else {
        totalOfflineAmount += sale.totalAmount;
      };
    };

    {
      totalOnlineAmount;
      totalOfflineAmount;
    };
  };

  // Helper functions for date extraction from timestamp
  private func timestampToDate(timestamp : Time.Time) : Text {
    // Simplified date extraction - in production, use proper date library
    let seconds = timestamp / 1_000_000_000;
    let days = seconds / 86400;
    // This is a simplified placeholder - proper implementation would convert to actual date
    Nat.toText(Int.abs(days));
  };

  private func timestampToMonth(timestamp : Time.Time) : Text {
    // Simplified month extraction - in production, use proper date library
    let seconds = timestamp / 1_000_000_000;
    let days = seconds / 86400;
    // This is a simplified placeholder - proper implementation would convert to actual month
    Nat.toText(Int.abs(days / 30));
  };

  private func timestampToYear(timestamp : Time.Time) : Text {
    // Simplified year extraction - in production, use proper date library
    let seconds = timestamp / 1_000_000_000;
    let days = seconds / 86400;
    // This is a simplified placeholder - proper implementation would convert to actual year
    Nat.toText(Int.abs(days / 365));
  };
};
