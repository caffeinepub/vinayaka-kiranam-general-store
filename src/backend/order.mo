module {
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
    totalAmount : {
      amount : Nat;
      currency : Text;
    };
    status : OrderStatus;
  };
};
