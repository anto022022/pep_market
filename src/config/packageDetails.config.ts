export const PackageDetails = {
  P1: {
    planId:'P1',
    name: 'Start',
    monthlyPrice: 0,
    features: {
      languages: 1,
      catalogType: 'level_one',
      ownDomain: false,
      multilingual: false,
    },
  },
  P2: {
    planId:'P2',
    name: 'Premium',
    monthlyPrice: 10,
    features: {
      languages: 2,
      catalogType: 'level_one_up',
      ownDomain: false,
      multilingual: false,
    },
  },
  P3:{
    planId:'P3',
    name:'Grow',
    monthlyPrice:29,
    features:{
        language:5,
        catalogType:'level_two_up',
        ownDomain:false,
        multilingual:true,
    },
  },
   P4:{
    planId:'P4',
    name:'Scale',
    monthlyPrice:49,
    features:{
        language:10,
        catalogType:'level_three_up',
        ownDomain:true,
        multilingual:true,
    },
  },
   P5:{
    planId:'P5',
    name:'Global',
    monthlyPrice:99,
    features:{
        language:5,
        catalogType:'level_four_up',
        ownDomain:true,
        multilingual:true,
    },
  },
};
