import React, { useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IMAGES_PER_PAGE = 2;
const ITEM_MARGIN = 20;
const ITEM_WIDTH = SCREEN_WIDTH - ITEM_MARGIN * 2;
const ITEM_HEIGHT = 250;
const PAGE_HEIGHT = SCREEN_HEIGHT - 200; // Account for header and pagination

// Import images from assets folder
const image1 = require('../assets/ChatGPT Image Jan 19, 2026, 09_24_53 PM.png');

// Image data array - add more images here as needed
const IMAGES = [
  { id: '1', source: image1 },
  // Add more images here when you have them:
  // { id: '2', source: require('../assets/image2.png') },
  // { id: '3', source: require('../assets/image3.png') },
];

// Generate page data for any page number (infinite)
const generatePageData = (pageNumber) => {
  const startIndex = (pageNumber - 1) * IMAGES_PER_PAGE;
  const pageImages = [];
  
  // Generate 2 images for this page by cycling through IMAGES array infinitely
  for (let i = 0; i < IMAGES_PER_PAGE; i++) {
    const imageIndex = (startIndex + i) % IMAGES.length;
    const image = IMAGES[imageIndex];
    pageImages.push({
      ...image,
      id: `${image.id}-page-${pageNumber}-${i}`,
    });
  }
  
  return {
    id: `page-${pageNumber}`,
    pageNumber: pageNumber,
    images: pageImages,
  };
};

// Generate a very large set of pages (effectively infinite - 10,000 pages)
// This allows for infinite pagination without performance issues
const TOTAL_PAGES = 10000;

const generateAllPages = () => {
  const pages = [];
  for (let i = 1; i <= TOTAL_PAGES; i++) {
    pages.push(generatePageData(i));
  }
  return pages;
};

const HomeScreen = () => {
  const flatListRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Generate all pages upfront (10,000 pages = effectively infinite)
  const pages = useMemo(() => generateAllPages(), []);

  const handleNext = () => {
    // Infinite pagination - can go forever
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    scrollToPage(nextPage);
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      const prevPage = currentPage - 1;
      setCurrentPage(prevPage);
      scrollToPage(prevPage);
    }
  };

  const scrollToPage = (page) => {
    const pageIndex = page - 1;
    
    if (flatListRef.current && pageIndex >= 0 && pageIndex < pages.length) {
      flatListRef.current.scrollToIndex({
        index: pageIndex,
        animated: true,
        viewPosition: 0,
      });
    }
  };

  const handlePageClick = (pageNumber) => {
    if (pageNumber !== currentPage && pageNumber >= 1 && pageNumber <= TOTAL_PAGES) {
      setCurrentPage(pageNumber);
      scrollToPage(pageNumber);
    }
  };

const renderPage = ({ item }) => {
  const isFirstPage = item.pageNumber === 1;

  return (
    <View style={styles.pageContainer}>
      {isFirstPage && (
        <View style={styles.headerContainer}>
          <Text style={styles.homepageTitle}>Homepage</Text>
        </View>
      )}

      {/* Scrollable page content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        {item.images.map((imageItem) => (
          <View key={imageItem.id} style={styles.imageContainer}>
            <Image
              source={imageItem.source}
              style={styles.image}
              resizeMode="cover"
            />
          </View>
        ))}
      </ScrollView>

    </View>
  );
};

  

  const getItemLayout = (data, index) => ({
    length: PAGE_HEIGHT,
    offset: PAGE_HEIGHT * index,
    index,
  });

  // Layout: Next .....14 15 16 ....... Previous
  const renderPagination = () => {
    const prevPage = currentPage > 1 ? currentPage - 1 : null;
    const nextPage = currentPage < TOTAL_PAGES ? currentPage + 1 : null;

    return (
      <View style={styles.pageNumberContainer}>
        <TouchableOpacity
          onPress={handleNext}
          activeOpacity={0.7}
          disabled={currentPage >= TOTAL_PAGES}
        >
          <Text
            style={[
              styles.navText,
              currentPage >= TOTAL_PAGES && styles.navTextDisabled,
            ]}
          >
            Next
          </Text>
        </TouchableOpacity>

        <Text style={styles.dots}>.....</Text>

        {prevPage ? (
          <TouchableOpacity
            onPress={() => handlePageClick(prevPage)}
            style={styles.pageNumberButton}
          >
            <Text style={styles.pageNumberText}>{prevPage}</Text>
          </TouchableOpacity>
        ) : null}

        <View style={[styles.pageNumberButton, styles.currentPageButton]}>
          <Text style={[styles.pageNumberText, styles.currentPageText]}>
            {currentPage}
          </Text>
        </View>

        {nextPage ? (
          <TouchableOpacity
            onPress={() => handlePageClick(nextPage)}
            style={styles.pageNumberButton}
          >
            <Text style={styles.pageNumberText}>{nextPage}</Text>
          </TouchableOpacity>
        ) : null}

        <Text style={styles.dots}>.......</Text>

        <TouchableOpacity
          onPress={handlePrevious}
          activeOpacity={0.7}
          disabled={currentPage <= 1}
        >
          <Text
            style={[
              styles.navText,
              currentPage <= 1 && styles.navTextDisabled,
            ]}
          >
            Previous
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const handleScroll = (event) => {
    // Prevent manual scrolling - snap back to current page
    const scrollY = event.nativeEvent.contentOffset.y;
    const expectedOffset = (currentPage - 1) * PAGE_HEIGHT;
    
    // If user scrolled away from current page, snap back
    if (Math.abs(scrollY - expectedOffset) > 10) {
      scrollToPage(currentPage);
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={pages}
        renderItem={renderPage}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        
        showsVerticalScrollIndicator={false}
        getItemLayout={getItemLayout}
        initialScrollIndex={0}
        onScrollToIndexFailed={(info) => {
          const wait = new Promise((resolve) => setTimeout(resolve, 500));
          wait.then(() => {
            flatListRef.current?.scrollToIndex({
              index: info.index,
              animated: true,
            });
          });
        }}
      />

      <View style={styles.paginationContainer}>
        {renderPagination()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  pageContainer: {
    width: SCREEN_WIDTH,
    height: PAGE_HEIGHT,
    paddingTop: 20,
    paddingHorizontal: ITEM_MARGIN,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  headerContainer: {
    width: '100%',
    paddingBottom: 20,
    alignItems: 'center',
  },
  homepageTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  imageContainer: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    marginBottom: ITEM_MARGIN,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  button: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  prevButton: {
    backgroundColor: '#1976D2',
  },
  nextButton: {
    backgroundColor: '#1976D2',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  pageNumberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  dots: {
    fontSize: 20,
    color: '#666',
    marginHorizontal: 8,
  },
  pageNumberButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 6,
    minWidth: 40,
    alignItems: 'center',
  },
  currentPageButton: {
    backgroundColor: '#1976D2',
  },
  pageNumberText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  currentPageText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  pageNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 8,
    paddingVertical: 12,
    marginTop: 8,
  },
  navText: {
    fontSize: 16,
    color: '#1976D2',
  },
  navTextDisabled: {
    color: '#999',
  },
  navTextPlaceholder: {
    width: 60,
  },
});

export default HomeScreen;
