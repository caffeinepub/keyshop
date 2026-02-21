import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Migration "migration";

(with migration = Migration.run)
actor {
  include MixinStorage();

  type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Nat;
    imageUrl : Text;
    category : Text;
  };

  type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  type Order = {
    orderId : Nat;
    products : [CartItem];
    totalAmount : Nat;
    customerName : Text;
    address : Text;
    customerId : ?Principal;
  };

  type UserProfile = {
    name : Text;
    email : Text;
    address : Text;
  };

  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, Order>();
  var nextProductId = 1;
  var nextOrderId = 1;
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public shared ({ caller }) func createProduct(name : Text, description : Text, price : Nat, category : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };

    let productId = nextProductId;
    let product : Product = {
      id = productId;
      name;
      description;
      price;
      imageUrl = "";
      category;
    };

    products.add(productId, product);
    nextProductId += 1;
    productId;
  };

  public shared ({ caller }) func updateProduct(id : Nat, name : Text, description : Text, price : Nat, category : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existing) {
        let product : Product = {
          id;
          name;
          description;
          price;
          imageUrl = existing.imageUrl;
          category;
        };
        products.add(id, product);
      };
    };
  };

  public query ({ caller }) func getProduct(id : Nat) : async ?Product {
    products.get(id);
  };

  public query ({ caller }) func searchProducts(searchTerm : Text) : async [Product] {
    let lowerTerm = searchTerm.trim(#char ' ').toLower();
    let results = List.empty<Product>();
    for ((_, product) in products.entries()) {
      if (product.name.toLower().contains(#text lowerTerm) or product.category.toLower().contains(#text lowerTerm)) {
        results.add(product);
      };
    };
    results.toArray();
  };

  public shared ({ caller }) func placeOrder(cartItems : [CartItem], customerName : Text, address : Text) : async Nat {
    var totalAmount = 0;
    for (item in cartItems.values()) {
      switch (products.get(item.productId)) {
        case (null) { Runtime.trap("Product not found") };
        case (?product) {
          totalAmount += product.price * item.quantity;
        };
      };
    };

    let orderId = nextOrderId;

    // Associate order with authenticated user if logged in
    let customerId = if (AccessControl.hasPermission(accessControlState, caller, #user)) {
      ?caller;
    } else {
      null;
    };

    let order : Order = {
      orderId;
      products = cartItems;
      totalAmount;
      customerName;
      address;
      customerId;
    };

    orders.add(orderId, order);
    nextOrderId += 1;
    orderId;
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray();
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray();
  };

  public query ({ caller }) func getUserOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their orders");
    };

    let userOrders = orders.filter(
      func(_, order) {
        switch (order.customerId) {
          case (?id) { id == caller };
          case (null) { false };
        };
      }
    );
    userOrders.values().toArray();
  };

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
};
