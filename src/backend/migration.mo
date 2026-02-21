import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  type OldProduct = {
    id : Nat;
    name : Text;
    description : Text;
    price : Nat;
    imageUrl : Text;
    category : Text;
  };

  type OldOrder = {
    orderId : Nat;
    products : [CartItem];
    totalAmount : Nat;
    customerName : Text;
    address : Text;
  };

  type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  type OldActor = {
    products : Map.Map<Nat, OldProduct>;
    orders : Map.Map<Nat, OldOrder>;
    var nextProductId : Nat;
  };

  type NewOrder = {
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

  public func run(old : OldActor) : {
    products : Map.Map<Nat, OldProduct>;
    orders : Map.Map<Nat, NewOrder>;
    var nextProductId : Nat;
    userProfiles : Map.Map<Principal, UserProfile>;
  } {
    let orders = old.orders.map<Nat, OldOrder, NewOrder>(
      func(_id, oldOrder) {
        { oldOrder with customerId = null };
      }
    );

    {
      products = old.products;
      orders;
      var nextProductId = old.nextProductId;
      userProfiles = Map.empty<Principal, UserProfile>();
    };
  };
};
